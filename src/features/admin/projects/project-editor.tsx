"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  addProjectTask,
  saveProjectProgress,
  updateProject,
  updateProjectTask,
} from "@/features/admin/projects/actions";
import type { AdminActionState } from "@/features/admin/lib/action-state";
import {
  projectStatusLabels,
  projectTaskAreaLabels,
  projectTaskStatusLabels,
  type ProjectDetails,
  type ProjectStatusValue,
  type ProjectTaskAreaValue,
  type ProjectTaskStatusValue,
  type ProjectTaskSummary,
} from "@/features/admin/projects/types";
import { AdminSignOutButton } from "@/features/admin/components/admin-sign-out-button";

const initialState: AdminActionState = {};
const inputClass =
  "mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

const projectStatuses: ProjectStatusValue[] = [
  "REQUESTED",
  "CONFIRMED",
  "IN_PROGRESS",
  "ON_HOLD",
  "COMPLETED",
  "CANCELLED",
];
const taskAreas: ProjectTaskAreaValue[] = ["DESIGN", "FRONTEND", "BACKEND", "QA", "OTHER"];
const taskStatuses: ProjectTaskStatusValue[] = ["TODO", "IN_PROGRESS", "COMPLETED"];

function ActionMessage({ state }: { state: AdminActionState }) {
  if (state.error) {
    return (
      <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
        {state.error}
      </p>
    );
  }
  if (state.success) {
    return (
      <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
        {state.success}
      </p>
    );
  }
  return null;
}

function ProjectDetailsForm({ project }: { project: ProjectDetails }) {
  const [state, formAction, pending] = useActionState(
    updateProject.bind(null, project.id),
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          Project name
          <input className={inputClass} defaultValue={project.title} maxLength={120} name="title" required />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Client name
          <input className={inputClass} defaultValue={project.clientName} maxLength={120} name="clientName" required />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Client email
          <input className={inputClass} defaultValue={project.clientEmail ?? ""} maxLength={254} name="clientEmail" type="email" />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Project lead
          <input className={inputClass} defaultValue={project.assignedTo ?? ""} maxLength={120} name="assignedTo" placeholder="Person responsible" />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Project status
          <select className={inputClass} defaultValue={project.status} name="status">
            {projectStatuses.map((status) => (
              <option key={status} value={status}>{projectStatusLabels[status]}</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-medium text-slate-700">
            Start date
            <input className={inputClass} defaultValue={project.startDate} name="startDate" type="date" />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Target date
            <input className={inputClass} defaultValue={project.targetDate} name="targetDate" type="date" />
          </label>
        </div>
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">
          Project details
          <textarea
            className={`${inputClass} min-h-32 resize-y`}
            defaultValue={project.description}
            maxLength={6000}
            name="description"
            required
            rows={5}
          />
        </label>
      </div>

      <ActionMessage state={state} />
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-400">
          Created {new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(project.createdAt))}
        </p>
        <button
          className="min-h-11 rounded-xl bg-[#082443] px-5 text-sm font-semibold text-white transition hover:bg-cyan-900 disabled:cursor-wait disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          {pending ? "Saving…" : "Save project details"}
        </button>
      </div>
    </form>
  );
}

function ProjectProgressForm({
  projectId,
  progressPercent,
}: {
  projectId: string;
  progressPercent: number;
}) {
  const [state, formAction, pending] = useActionState(
    saveProjectProgress.bind(null, projectId),
    initialState,
  );
  const [percentage, setPercentage] = useState(progressPercent);
  const [noteOpen, setNoteOpen] = useState(false);

  return (
    <form action={formAction} className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center justify-between gap-3">
        <label className="text-sm font-semibold text-slate-800" htmlFor="project-progress">
          Update project progress
        </label>
        <span className="text-lg font-semibold tabular-nums text-cyan-900">{percentage}%</span>
      </div>
      <input
        aria-valuetext={`${percentage}% project progress`}
        className="w-full accent-cyan-700"
        id="project-progress"
        max={100}
        min={0}
        name="percentage"
        onChange={(event) => {
          setPercentage(Number(event.currentTarget.value));
          setNoteOpen(true);
        }}
        step={1}
        type="range"
        value={percentage}
      />
      <div className="flex justify-between text-xs text-slate-400">
        <span>0%</span>
        <span>100%</span>
      </div>

      {noteOpen && (
        <div className="space-y-3 rounded-lg border border-cyan-100 bg-white p-3">
          <label className="block text-sm font-medium text-slate-700" htmlFor="project-progress-note">
            What is happening at {percentage}%?
            <textarea
              className={`${inputClass} min-h-24 resize-y`}
              id="project-progress-note"
              maxLength={2000}
              minLength={1}
              name="note"
              placeholder="Describe what is in progress, what changed, and what is next."
              required
              rows={3}
            />
          </label>
          <ActionMessage state={state} />
          <button
            className="min-h-10 rounded-lg bg-cyan-800 px-4 text-xs font-semibold text-white hover:bg-cyan-900 disabled:cursor-wait disabled:opacity-60"
            disabled={pending}
            type="submit"
          >
            {pending ? "Saving…" : "Save progress note"}
          </button>
        </div>
      )}
    </form>
  );
}

function formatProgressDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function ProjectTaskForm({
  projectId,
  task,
}: {
  projectId: string;
  task: ProjectTaskSummary;
}) {
  const [state, formAction, pending] = useActionState(
    updateProjectTask.bind(null, projectId, task.id),
    initialState,
  );

  return (
    <form action={formAction} className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          Task
          <input className={inputClass} defaultValue={task.title} maxLength={120} name="title" required />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Area
          <select className={inputClass} defaultValue={task.area} name="area">
            {taskAreas.map((area) => (
              <option key={area} value={area}>{projectTaskAreaLabels[area]}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700">
          Status
          <select className={inputClass} defaultValue={task.status} name="status">
            {taskStatuses.map((status) => (
              <option key={status} value={status}>{projectTaskStatusLabels[status]}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700">
          Assigned to
          <input className={inputClass} defaultValue={task.assignedTo ?? ""} maxLength={120} name="assignedTo" placeholder="Person handling this task" />
        </label>
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">
          Notes
          <textarea className={`${inputClass} min-h-20 resize-y`} defaultValue={task.description} maxLength={3000} name="description" rows={2} />
        </label>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <ActionMessage state={state} />
        <div className="ml-auto flex gap-2">
          <button
            className="min-h-10 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-800 hover:bg-rose-50 disabled:opacity-60"
            disabled={pending}
            name="intent"
            type="submit"
            value="delete"
          >
            Remove task
          </button>
          <button
            className="min-h-10 rounded-lg bg-cyan-800 px-4 text-xs font-semibold text-white hover:bg-cyan-900 disabled:opacity-60"
            disabled={pending}
            type="submit"
          >
            {pending ? "Saving…" : "Save task"}
          </button>
        </div>
      </div>
    </form>
  );
}

function AddProjectTaskForm({ projectId }: { projectId: string }) {
  const [state, formAction, pending] = useActionState(
    addProjectTask.bind(null, projectId),
    initialState,
  );

  return (
    <form action={formAction} className="grid gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:grid-cols-2">
      <h3 className="text-sm font-semibold text-slate-900 sm:col-span-2">Add a task or milestone</h3>
      <label className="text-sm font-medium text-slate-700">
        Task name
        <input className={inputClass} maxLength={120} name="title" required />
      </label>
      <label className="text-sm font-medium text-slate-700">
        Area
        <select className={inputClass} defaultValue="OTHER" name="area">
          {taskAreas.map((area) => (
            <option key={area} value={area}>{projectTaskAreaLabels[area]}</option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium text-slate-700">
        Assigned to
        <input className={inputClass} maxLength={120} name="assignedTo" />
      </label>
      <label className="text-sm font-medium text-slate-700">
        Status
        <select className={inputClass} defaultValue="TODO" name="status">
          {taskStatuses.map((status) => (
            <option key={status} value={status}>{projectTaskStatusLabels[status]}</option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium text-slate-700 sm:col-span-2">
        Notes
        <textarea className={`${inputClass} min-h-20 resize-y`} maxLength={3000} name="description" rows={2} />
      </label>
      <ActionMessage state={state} />
      <div className="sm:col-span-2">
        <button
          className="min-h-10 rounded-lg bg-[#082443] px-4 text-xs font-semibold text-white hover:bg-cyan-900 disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          {pending ? "Adding…" : "Add task"}
        </button>
      </div>
    </form>
  );
}

export function AdminProjectEditor({ project }: { project: ProjectDetails }) {
  const completedTasks = project.tasks.filter((task) => task.status === "COMPLETED").length;
  const taskCompletion = project.tasks.length
    ? Math.round((completedTasks / project.tasks.length) * 100)
    : 0;
  const progress = project.progressPercent;

  return (
    <main className="min-h-screen bg-[#f4f7fb] px-4 py-5 text-slate-900 sm:px-7 sm:py-8">
      <div className="mx-auto max-w-[88rem]">
        <header className="mb-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link className="text-sm font-medium text-cyan-800 hover:text-cyan-950" href="/admin/projects">
              ← All projects
            </Link>
            <p className="mt-4 text-sm font-medium text-cyan-800">{project.clientName}</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-[-0.045em] text-slate-950">
              {project.title}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Track project confirmation, start building, and update work as it is completed.
            </p>
          </div>
          <AdminSignOutButton />
        </header>

        <section className="mb-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,35,65,0.035)] sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">Project progress</p>
              <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">{progress}%</p>
            </div>
            <p className="text-sm text-slate-500">
              Task completion: {completedTasks} of {project.tasks.length} ({taskCompletion}%)
            </p>
          </div>
          <div aria-label={`${progress}% project complete`} className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-600 to-blue-600 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">
            Set status to <strong>Confirmed</strong> when the client approves. Change it to <strong>Building</strong> when development starts.
          </p>
          <div className="mt-5 grid gap-5 border-t border-slate-100 pt-5 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <ProjectProgressForm
              key={`${project.id}-${project.progressUpdates[0]?.id ?? "no-updates"}`}
              projectId={project.id}
              progressPercent={progress}
            />
            <section aria-labelledby="progress-history-heading">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-slate-900" id="progress-history-heading">
                  Progress notes
                </h2>
                <span className="text-xs text-slate-400">{project.progressUpdates.length} updates</span>
              </div>
              <div className="mt-3 max-h-80 space-y-3 overflow-y-auto pr-1">
                {project.progressUpdates.map((update) => (
                  <article className="rounded-xl border border-slate-200 bg-white p-3" key={update.id}>
                    <header className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-cyan-100 px-2.5 py-1 text-xs font-semibold text-cyan-900">
                        {update.percentage}%
                      </span>
                      <time className="text-xs text-slate-400" dateTime={update.createdAt}>
                        {formatProgressDate(update.createdAt)}
                      </time>
                    </header>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                      {update.note}
                    </p>
                  </article>
                ))}
                {project.progressUpdates.length === 0 && (
                  <p className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
                    No progress notes yet. Move the slider and save a note to start the history.
                  </p>
                )}
              </div>
            </section>
          </div>
        </section>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,35,65,0.035)] sm:p-6">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-slate-900">Project details</h2>
              <p className="mt-1 text-sm text-slate-500">Client, ownership, dates, and current stage.</p>
            </div>
            <ProjectDetailsForm key={project.updatedAt} project={project} />
            {project.clientEmail && (
              <a className="mt-4 inline-block text-sm font-medium text-cyan-800 hover:underline" href={`mailto:${project.clientEmail}`}>
                Email the client
              </a>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,35,65,0.035)] sm:p-6">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-slate-900">Build progress</h2>
              <p className="mt-1 text-sm text-slate-500">
                Track frontend, backend, design, quality checks, and custom milestones with individual owners.
              </p>
            </div>
            <div className="space-y-3">
              {project.tasks.map((task) => (
                <ProjectTaskForm key={task.id} projectId={project.id} task={task} />
              ))}
              {project.tasks.length === 0 && (
                <p className="rounded-xl border border-dashed border-slate-300 px-4 py-7 text-center text-sm text-slate-500">
                  No tasks yet. Add milestones to track project progress.
                </p>
              )}
              <AddProjectTaskForm key={`${project.id}-new-task-${project.updatedAt}`} projectId={project.id} />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
