import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminProjectsManager } from "@/features/admin/projects/project-manager";
import { getAuthConfigurationError } from "@/lib/auth-config";
import { getVerifiedAdminSession } from "@/lib/admin-session";
import { getPrisma } from "@/lib/prisma";
import type {
  ProjectFilter,
  ProjectStatusCounts,
  ProjectStatusValue,
  ProjectSummary,
} from "@/features/admin/projects/types";

type AdminProjectsSearchParams = Promise<{
  [key: string]: string | string[] | undefined;
}>;

const projectStatuses: ProjectStatusValue[] = [
  "REQUESTED",
  "CONFIRMED",
  "IN_PROGRESS",
  "ON_HOLD",
  "COMPLETED",
  "CANCELLED",
];

function parseProjectFilter(value: string | string[] | undefined): ProjectFilter {
  if (value === "DELETED") return "DELETED";
  if (value === "ALL" || value === undefined) return "ALL";
  return projectStatuses.find((status) => status === value) ?? "ALL";
}

export default function AdminProjectsPage({
  searchParams,
}: {
  searchParams: AdminProjectsSearchParams;
}) {
  return (
    <Suspense fallback={<div aria-label="Loading projects" className="min-h-screen animate-pulse bg-[#f4f7fb]" />}>
      <AdminProjectsPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminProjectsPageContent({
  searchParams,
}: {
  searchParams: AdminProjectsSearchParams;
}) {
  if (getAuthConfigurationError()) redirect("/admin/login");
  if (!(await getVerifiedAdminSession())) redirect("/admin/login");

  const filter = parseProjectFilter((await searchParams).filter);
  const where =
    filter === "DELETED"
      ? { deletedAt: { not: null } }
      : filter === "ALL"
        ? { deletedAt: null }
        : { deletedAt: null, status: filter };
  const prisma = getPrisma();
  const [projects, projectsByStatus, deletedProjectCount] = await Promise.all([
    prisma.project.findMany({
      where,
      select: {
        id: true,
        title: true,
        clientName: true,
        description: true,
        status: true,
        assignedTo: true,
        targetDate: true,
        deletedAt: true,
        progressPercent: true,
        tasks: { select: { status: true } },
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.project.groupBy({
      by: ["status"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    prisma.project.count({ where: { deletedAt: { not: null } } }),
  ]);
  const projectStatusCounts: ProjectStatusCounts = {
    REQUESTED: 0,
    CONFIRMED: 0,
    IN_PROGRESS: 0,
    ON_HOLD: 0,
    COMPLETED: 0,
    CANCELLED: 0,
    DELETED: deletedProjectCount,
  };
  for (const project of projectsByStatus) {
    projectStatusCounts[project.status] = project._count._all;
  }

  const projectSummaries: ProjectSummary[] = projects.map((project) => ({
    ...project,
    deletedAt: project.deletedAt?.toISOString() ?? null,
    targetDate: project.targetDate?.toISOString().slice(0, 10) ?? null,
  }));

  return (
    <AdminProjectsManager
      filter={filter}
      projectStatusCounts={projectStatusCounts}
      projects={projectSummaries}
    />
  );
}
