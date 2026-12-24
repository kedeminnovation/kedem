import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminProjectsManager } from "@/features/admin/projects/project-manager";
import { getAuthConfigurationError } from "@/lib/auth-config";
import { getVerifiedAdminSession } from "@/lib/admin-session";
import { getPrisma } from "@/lib/prisma";
import type { ProjectSummary } from "@/features/admin/projects/types";

export default function AdminProjectsPage() {
  return (
    <Suspense fallback={<div aria-label="Loading projects" className="min-h-screen animate-pulse bg-[#f4f7fb]" />}>
      <AdminProjectsPageContent />
    </Suspense>
  );
}

async function AdminProjectsPageContent() {
  if (getAuthConfigurationError()) redirect("/admin/login");
  if (!(await getVerifiedAdminSession())) redirect("/admin/login");

  const projects = await getPrisma().project.findMany({
    select: {
      id: true,
      title: true,
      clientName: true,
      description: true,
      status: true,
      assignedTo: true,
      targetDate: true,
      progressPercent: true,
      tasks: { select: { status: true } },
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  const projectSummaries: ProjectSummary[] = projects.map((project) => ({
    ...project,
    targetDate: project.targetDate?.toISOString().slice(0, 10) ?? null,
  }));

  return <AdminProjectsManager projects={projectSummaries} />;
}
