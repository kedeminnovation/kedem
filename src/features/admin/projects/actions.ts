"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getVerifiedAdminSession } from "@/lib/admin-session";
import { getPrisma } from "@/lib/prisma";
import type { AdminActionState } from "@/features/admin/lib/action-state";

const dateField = z.string().refine(
  (value) => {
    if (value === "") return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsedDate = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(parsedDate.getTime()) &&
      parsedDate.toISOString().slice(0, 10) === value
    );
  },
  { message: "Enter a valid calendar date." },
);

const projectSchema = z
  .object({
    title: z.string().trim().min(2, "Project name must have at least 2 characters.").max(120),
    clientName: z.string().trim().min(1, "Enter the client name.").max(120),
    clientEmail: z.union([z.string().trim().email().max(254), z.literal("")]),
    description: z.string().trim().min(1, "Add a project description.").max(6000),
    status: z.enum([
      "REQUESTED",
      "CONFIRMED",
      "IN_PROGRESS",
      "ON_HOLD",
      "COMPLETED",
      "CANCELLED",
    ]),
    assignedTo: z.string().trim().max(120),
    startDate: dateField,
    targetDate: dateField,
  })
  .superRefine((project, context) => {
    if (
      project.startDate &&
      project.targetDate &&
      project.targetDate < project.startDate
    ) {
      context.addIssue({
        code: "custom",
        path: ["targetDate"],
        message: "Target date cannot be earlier than the start date.",
      });
    }
  });

const taskSchema = z.object({
  title: z.string().trim().min(1, "Enter a task name.").max(120),
  area: z.enum(["DESIGN", "FRONTEND", "BACKEND", "QA", "OTHER"]),
  description: z.string().trim().max(3000),
  status: z.enum(["TODO", "IN_PROGRESS", "COMPLETED"]),
  assignedTo: z.string().trim().max(120),
});
const progressUpdateSchema = z.object({
  percentage: z.string().regex(/^(100|[1-9]?\d)$/).transform(Number),
  note: z.string().trim().min(1, "Add a note about this progress update.").max(2000),
});

function field(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function validationError(error: z.ZodError) {
  return error.issues
    .slice(0, 4)
    .map((issue) => issue.message)
    .join(" ");
}

function toDate(value: string) {
  return value ? new Date(`${value}T00:00:00.000Z`) : null;
}

function revalidateProjectViews(projectId?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/projects");
  if (projectId) revalidatePath(`/admin/projects/${projectId}`);
}

export async function createProject(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await getVerifiedAdminSession();
  if (!admin) return { error: "Your verified admin session is required to manage projects." };

  const parsed = projectSchema.safeParse({
    title: field(formData, "title"),
    clientName: field(formData, "clientName"),
    clientEmail: field(formData, "clientEmail"),
    description: field(formData, "description"),
    status: field(formData, "status") || "REQUESTED",
    assignedTo: field(formData, "assignedTo"),
    startDate: field(formData, "startDate"),
    targetDate: field(formData, "targetDate"),
  });
  if (!parsed.success) return { error: validationError(parsed.error) };

  const project = parsed.data;
  const createdProject = await getPrisma().$transaction(async (transaction) => {
    const maximumOrder = await transaction.project.aggregate({
      _max: { sortOrder: true },
    });
    return transaction.project.create({
      data: {
        ...project,
        clientEmail: project.clientEmail || null,
        assignedTo: project.assignedTo || null,
        startDate: toDate(project.startDate),
        targetDate: toDate(project.targetDate),
        sortOrder: (maximumOrder._max.sortOrder ?? -1) + 1,
        tasks: {
          create: [
            { title: "Frontend", area: "FRONTEND" },
            { title: "Backend", area: "BACKEND" },
          ],
        },
      },
    });
  });

  revalidateProjectViews(createdProject.id);
  redirect(`/admin/projects/${createdProject.id}`);
}

export async function updateProject(
  projectId: string,
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await getVerifiedAdminSession();
  if (!admin) return { error: "Your verified admin session is required to manage projects." };
  if (!projectId || projectId.length > 64) return { error: "This project could not be found." };

  const parsed = projectSchema.safeParse({
    title: field(formData, "title"),
    clientName: field(formData, "clientName"),
    clientEmail: field(formData, "clientEmail"),
    description: field(formData, "description"),
    status: field(formData, "status"),
    assignedTo: field(formData, "assignedTo"),
    startDate: field(formData, "startDate"),
    targetDate: field(formData, "targetDate"),
  });
  if (!parsed.success) return { error: validationError(parsed.error) };

  const project = parsed.data;
  const updated = await getPrisma().project.updateMany({
    where: { id: projectId, deletedAt: null },
    data: {
      ...project,
      clientEmail: project.clientEmail || null,
      assignedTo: project.assignedTo || null,
      startDate: toDate(project.startDate),
      targetDate: toDate(project.targetDate),
    },
  });
  if (updated.count !== 1) return { error: "This project no longer exists. Refresh and try again." };

  revalidateProjectViews(projectId);
  return { success: "Project details saved." };
}

export async function deleteProject(projectId: string): Promise<{ error?: string }> {
  const admin = await getVerifiedAdminSession();
  if (!admin) return { error: "Your verified admin session is required to manage projects." };

  const validProjectId = z.string().min(1).max(64).safeParse(projectId);
  if (!validProjectId.success) return { error: "This project could not be found." };

  const deleted = await getPrisma().project.updateMany({
    where: { id: validProjectId.data, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  if (deleted.count !== 1) {
    return { error: "This project no longer exists. Refresh and try again." };
  }

  revalidateProjectViews(validProjectId.data);
  return {};
}

export async function restoreProject(projectId: string): Promise<{ error?: string }> {
  const admin = await getVerifiedAdminSession();
  if (!admin) return { error: "Your verified admin session is required to manage projects." };

  const validProjectId = z.string().min(1).max(64).safeParse(projectId);
  if (!validProjectId.success) return { error: "This project could not be found." };

  const restored = await getPrisma().project.updateMany({
    where: { id: validProjectId.data, deletedAt: { not: null } },
    data: { deletedAt: null },
  });
  if (restored.count !== 1) {
    return { error: "This deleted project no longer exists. Refresh and try again." };
  }

  revalidateProjectViews(validProjectId.data);
  return {};
}

export async function saveProjectProgress(
  projectId: string,
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  void _previousState;

  const admin = await getVerifiedAdminSession();
  if (!admin) return { error: "Your verified admin session is required to manage projects." };

  const validProjectId = z.string().min(1).max(64).safeParse(projectId);
  if (!validProjectId.success) return { error: "This project could not be found." };

  const rawPercentage = formData.get("percentage");
  const rawNote = formData.get("note");
  const parsed = progressUpdateSchema.safeParse({
    percentage: typeof rawPercentage === "string" ? rawPercentage.trim() : "",
    note: typeof rawNote === "string" ? rawNote.trim() : "",
  });
  if (!parsed.success) return { error: validationError(parsed.error) };

  const saved = await getPrisma().$transaction(async (transaction) => {
    const updated = await transaction.project.updateMany({
      where: { id: validProjectId.data, deletedAt: null },
      data: { progressPercent: parsed.data.percentage },
    });
    if (updated.count !== 1) return false;

    await transaction.projectProgressUpdate.create({
      data: {
        projectId: validProjectId.data,
        percentage: parsed.data.percentage,
        note: parsed.data.note,
      },
    });
    return true;
  });
  if (!saved) return { error: "This project no longer exists. Refresh and try again." };

  revalidateProjectViews(validProjectId.data);
  return { success: "Progress note saved." };
}

export async function addProjectTask(
  projectId: string,
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await getVerifiedAdminSession();
  if (!admin) return { error: "Your verified admin session is required to manage project tasks." };

  const parsed = taskSchema.safeParse({
    title: field(formData, "title"),
    area: field(formData, "area") || "OTHER",
    description: field(formData, "description"),
    status: field(formData, "status") || "TODO",
    assignedTo: field(formData, "assignedTo"),
  });
  if (!parsed.success) return { error: validationError(parsed.error) };

  const prisma = getPrisma();
  const projectExists = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true, deletedAt: true },
  });
  if (!projectExists || projectExists.deletedAt) {
    return { error: "This project no longer exists. Refresh and try again." };
  }

  const maximumOrder = await prisma.projectTask.aggregate({
    where: { projectId },
    _max: { sortOrder: true },
  });
  await prisma.projectTask.create({
    data: {
      ...parsed.data,
      assignedTo: parsed.data.assignedTo || null,
      projectId,
      sortOrder: (maximumOrder._max.sortOrder ?? -1) + 1,
    },
  });

  revalidateProjectViews(projectId);
  return { success: "Task added." };
}

export async function updateProjectTask(
  projectId: string,
  taskId: string,
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await getVerifiedAdminSession();
  if (!admin) return { error: "Your verified admin session is required to manage project tasks." };
  const activeProject = await getPrisma().project.findFirst({
    where: { id: projectId, deletedAt: null },
    select: { id: true },
  });
  if (!activeProject) return { error: "This project no longer exists. Refresh and try again." };

  if (field(formData, "intent") === "delete") {
    const deleted = await getPrisma().projectTask.deleteMany({
      where: { id: taskId, projectId },
    });
    if (deleted.count !== 1) return { error: "This task no longer exists. Refresh and try again." };
    revalidateProjectViews(projectId);
    return { success: "Task removed." };
  }

  const parsed = taskSchema.safeParse({
    title: field(formData, "title"),
    area: field(formData, "area"),
    description: field(formData, "description"),
    status: field(formData, "status"),
    assignedTo: field(formData, "assignedTo"),
  });
  if (!parsed.success) return { error: validationError(parsed.error) };

  const updated = await getPrisma().projectTask.updateMany({
    where: { id: taskId, projectId },
    data: {
      ...parsed.data,
      assignedTo: parsed.data.assignedTo || null,
    },
  });
  if (updated.count !== 1) return { error: "This task no longer exists. Refresh and try again." };

  revalidateProjectViews(projectId);
  return { success: "Task saved." };
}

export async function moveProject(
  projectId: string,
  direction: "up" | "down",
): Promise<{ error?: string }> {
  const admin = await getVerifiedAdminSession();
  if (!admin) return { error: "Your verified admin session is required to manage projects." };
  if (!projectId || projectId.length > 64 || !["up", "down"].includes(direction)) {
    return { error: "That project move is not valid." };
  }

  const prisma = getPrisma();
  const projects = await prisma.project.findMany({
    where: { deletedAt: null },
    select: { id: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  const currentIndex = projects.findIndex((project) => project.id === projectId);
  const targetIndex = currentIndex + (direction === "up" ? -1 : 1);
  if (currentIndex < 0 || targetIndex < 0 || targetIndex >= projects.length) return {};

  const reordered = [...projects];
  [reordered[currentIndex], reordered[targetIndex]] = [
    reordered[targetIndex],
    reordered[currentIndex],
  ];
  await prisma.$transaction(
    reordered.map((project, sortOrder) =>
      prisma.project.update({
        where: { id: project.id },
        data: { sortOrder },
      }),
    ),
  );
  revalidateProjectViews();
  return {};
}
