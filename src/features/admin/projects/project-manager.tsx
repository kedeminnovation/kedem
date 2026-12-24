"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  deleteProject,
  moveProject,
  restoreProject,
} from "@/features/admin/projects/actions";
import { ProjectCreateForm } from "@/features/admin/projects/project-create-form";
import {
  projectStatusLabels,
  type ProjectFilter,
  type ProjectStatusCounts,
  type ProjectStatusValue,
  type ProjectSummary,
} from "@/features/admin/projects/types";
import { AdminSignOutButton } from "@/features/admin/components/admin-sign-out-button";

const statusStyles: Record<ProjectStatusValue, string> = {
  REQUESTED: "bg-slate-100 text-slate-700",
  CONFIRMED: "bg-blue-100 text-blue-800",
  IN_PROGRESS: "bg-cyan-100 text-cyan-800",
  ON_HOLD: "bg-amber-100 text-amber-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-rose-100 text-rose-800",
};

const projectFilters: { filter: ProjectFilter; label: string }[] = [
  { filter: "ALL", label: "All active" },
  { filter: "REQUESTED", label: "Requested" },
  { filter: "CONFIRMED", label: "Confirmed" },
  { filter: "IN_PROGRESS", label: "Ongoing" },
  { filter: "ON_HOLD", label: "On hold" },
  { filter: "COMPLETED", label: "Completed" },
  { filter: "CANCELLED", label: "Cancelled / rejected" },
  { filter: "DELETED", label: "Deleted" },
];

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00.000Z`));
}

function filterCount(counts: ProjectStatusCounts, filter: ProjectFilter) {
  if (filter === "DELETED") return counts.DELETED;
  if (filter !== "ALL") return counts[filter];
  return Object.entries(counts).reduce(
    (total, [status, count]) => total + (status === "DELETED" ? 0 : count),
    0,
  );
}

function filterHref(filter: ProjectFilter) {
  return filter === "ALL" ? "/admin/projects" : `/admin/projects?filter=${filter}`;
}

export function AdminProjectsManager({
  filter,
  projectStatusCounts,
  projects,
}: {
  filter: ProjectFilter;
  projectStatusCounts: ProjectStatusCounts;
  projects: ProjectSummary[];
}) {
  const router = useRouter();
  const [displayCount, setDisplayCount] = useState(Math.min(10, Math.max(1, projects.length)));
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const visibleCount = Math.min(displayCount, projects.length);
  const visibleProjects = projects.slice(0, visibleCount);

  function reorder(projectId: string, direction: "up" | "down") {
    startTransition(async () => {
      setError(null);
      try {
        const result = await moveProject(projectId, direction);
        if (result.error) {
          setError(result.error);
          return;
        }
        router.refresh();
      } catch (requestError) {
        console.error("Could not reorder projects.", requestError);
        setError("The project order could not be saved. Please try again.");
      }
    });
  }

  function removeProject(projectId: string, title: string) {
    if (!window.confirm(`Move "${title}" to Deleted? Its tasks and progress notes will be kept.`)) {
      return;
    }

    startTransition(async () => {
      setError(null);
      try {
        const result = await deleteProject(projectId);
        if (result.error) {
          setError(result.error);
          return;
        }
        router.refresh();
      } catch (requestError) {
        console.error("Could not delete the project.", requestError);
        setError("The project could not be moved to Deleted. Please try again.");
      }
    });
  }

  function restoreArchivedProject(projectId: string) {
    startTransition(async () => {
      setError(null);
      try {
        const result = await restoreProject(projectId);
        if (result.error) {
          setError(result.error);
          return;
        }
        router.refresh();
      } catch (requestError) {
        console.error("Could not restore the project.", requestError);
        setError("The project could not be restored. Please try again.");
      }
    });
  }
  return (
    <main className="min-h-screen bg-[#f4f7fb] px-4 py-5 text-slate-900 sm:px-7 sm:py-8">
      <div className="mx-auto max-w-[88rem]">
        <header className="mb-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link className="text-sm font-medium text-cyan-800 hover:text-cyan-950" href="/admin">
              ← Dashboard
            </Link>
            <p className="mt-4 text-sm font-medium text-cyan-800">Private project tracker</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-[-0.045em] text-slate-950">
              Projects
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage client projects, confirmation and build progress. This workspace is private and does not publish project details to the website.
            </p>
          </div>
          <AdminSignOutButton />
        </header>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,35,65,0.035)] sm:p-6">
          <nav aria-label="Filter projects" className="mb-5 flex flex-wrap gap-2">
            {projectFilters.map((item) => (
              <Link
                aria-current={filter === item.filter ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  filter === item.filter
                    ? "border-cyan-800 bg-cyan-900 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-cyan-200 hover:text-cyan-900"
                }`}
                href={filterHref(item.filter)}
                key={item.filter}
              >
                {item.label}
                <span className="tabular-nums opacity-75">
                  {filterCount(projectStatusCounts, item.filter)}
                </span>
              </Link>
            ))}
          </nav>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {filter === "DELETED" ? "Deleted projects" : "Project workspace"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {projects.length} {projects.length === 1 ? "project" : "projects"}
                {filter === "ALL" ? " · ordered manually" : ""}
              </p>
            </div>
            {filter !== "DELETED" && (
              <button
                aria-expanded={showCreateForm}
                className="min-h-10 rounded-xl bg-[#082443] px-4 text-sm font-semibold text-white transition hover:bg-cyan-900"
                onClick={() => setShowCreateForm((open) => !open)}
                type="button"
              >
                {showCreateForm ? "Close form" : "Add project"}
              </button>
            )}
          </div>

          {showCreateForm && filter !== "DELETED" && (
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
              <h3 className="mb-4 text-sm font-semibold text-slate-900">New project</h3>
              <ProjectCreateForm />
            </div>
          )}

          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="project-display-count">
                Projects to display
              </label>
              <span className="text-sm tabular-nums text-slate-500">
                Showing {visibleCount} of {projects.length}
              </span>
            </div>
            <input
              className="mt-3 w-full accent-cyan-700"
              id="project-display-count"
              max={Math.max(projects.length, 1)}
              min={1}
              onChange={(event) => setDisplayCount(Number(event.currentTarget.value))}
              type="range"
              value={visibleCount || 1}
            />
            <div className="mt-1 flex justify-between text-[0.68rem] text-slate-400">
              <span>1</span>
              <span>{projects.length || 1}</span>
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
              {error}
            </p>
          )}

          <div className="mt-5 space-y-3">
            {visibleProjects.map((project) => {
              const completedTasks = project.tasks.filter((task) => task.status === "COMPLETED").length;
              const taskCompletion = project.tasks.length
                ? Math.round((completedTasks / project.tasks.length) * 100)
                : 0;
              const progress = project.progressPercent;
              const position = projects.findIndex((entry) => entry.id === project.id);
              const isDeleted = project.deletedAt !== null;
              const projectContent = (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-base font-semibold text-slate-900">{project.title}</h3>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ${
                        isDeleted
                          ? "bg-slate-200 text-slate-700"
                          : statusStyles[project.status]
                      }`}
                    >
                      {isDeleted ? "Deleted" : projectStatusLabels[project.status]}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {project.clientName}
                    {project.assignedTo ? ` · Lead: ${project.assignedTo}` : ""}
                    {project.targetDate ? ` · Due ${formatDate(project.targetDate)}` : ""}
                    {project.deletedAt
                      ? ` · Deleted ${formatDate(project.deletedAt.slice(0, 10))}`
                      : ""}
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <div
                      aria-label={`${progress}% complete`}
                      className="h-1.5 max-w-56 flex-1 overflow-hidden rounded-full bg-slate-100"
                    >
                      <div className="h-full rounded-full bg-cyan-600" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="text-xs tabular-nums text-slate-500">
                      {progress}% progress · {completedTasks}/{project.tasks.length} tasks ({taskCompletion}%)
                    </span>
                  </div>
                </>
              );

              return (
                <article
                  className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
                  key={project.id}
                >
                  {isDeleted ? (
                    <div className="min-w-0 rounded-lg">{projectContent}</div>
                  ) : (
                    <Link
                      className="min-w-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-cyan-700"
                      href={`/admin/projects/${project.id}`}
                    >
                      {projectContent}
                    </Link>
                  )}
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    {isDeleted ? (
                      <button
                        className="min-h-9 rounded-lg border border-cyan-200 px-3 text-xs font-semibold text-cyan-900 hover:bg-cyan-50 disabled:cursor-wait disabled:opacity-60"
                        disabled={pending}
                        onClick={() => restoreArchivedProject(project.id)}
                        type="button"
                      >
                        Restore
                      </button>
                    ) : (
                      <>
                        {filter === "ALL" && (
                          <>
                            <button
                              aria-label={`Move ${project.title} up`}
                              className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-35"
                              disabled={pending || position === 0}
                              onClick={() => reorder(project.id, "up")}
                              type="button"
                            >
                              ↑
                            </button>
                            <button
                              aria-label={`Move ${project.title} down`}
                              className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-35"
                              disabled={pending || position === projects.length - 1}
                              onClick={() => reorder(project.id, "down")}
                              type="button"
                            >
                              ↓
                            </button>
                          </>
                        )}
                        <Link
                          className="rounded-lg border border-cyan-200 px-3 py-2 text-xs font-semibold text-cyan-900 hover:bg-cyan-50"
                          href={`/admin/projects/${project.id}`}
                        >
                          Details
                        </Link>
                        <button
                          className="min-h-9 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-800 hover:bg-rose-50 disabled:cursor-wait disabled:opacity-60"
                          disabled={pending}
                          onClick={() => removeProject(project.id, project.title)}
                          type="button"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
            {projects.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-300 px-5 py-12 text-center">
                <h3 className="font-semibold text-slate-800">
                  {filter === "DELETED"
                    ? "No deleted projects"
                    : filter === "ALL"
                      ? "No projects yet"
                      : "No projects in this status"}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {filter === "DELETED"
                    ? "Projects moved to Deleted will stay counted here, with their tasks and progress notes."
                    : filter === "ALL"
                      ? "Add a project to begin tracking confirmation, assignments and delivery."
                      : "Projects in this status will appear here."}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
