import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { AdminProjectEditor } from "@/features/admin/projects/project-editor";
import { getAuthConfigurationError } from "@/lib/auth-config";
import { getVerifiedAdminSession } from "@/lib/admin-session";
import { getPrisma } from "@/lib/prisma";
import type { ProjectDetails } from "@/features/admin/projects/types";

export default function AdminProjectDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div aria-label="Loading project" className="min-h-screen animate-pulse bg-[#f4f7fb]" />}>
      <AdminProjectDetailsPageContent params={params} />
    </Suspense>
  );
}

async function AdminProjectDetailsPageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (getAuthConfigurationError()) redirect("/admin/login");
  if (!(await getVerifiedAdminSession())) redirect("/admin/login");

  const { id } = await params;
  const project = await getPrisma().project.findFirst({
    where: { id, deletedAt: null },
    include: {
      tasks: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
      progressUpdates: {
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: { id: true, percentage: true, note: true, createdAt: true },
      },
    },
  });
  if (!project) notFound();

  const details: ProjectDetails = {
    ...project,
    startDate: project.startDate?.toISOString().slice(0, 10) ?? "",
    targetDate: project.targetDate?.toISOString().slice(0, 10) ?? "",
    progressPercent: project.progressPercent,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
    progressUpdates: project.progressUpdates.map((update) => ({
      ...update,
      createdAt: update.createdAt.toISOString(),
    })),
  };
  return <AdminProjectEditor project={details} />;
}
