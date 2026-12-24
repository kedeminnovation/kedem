"use client";

import { useActionState } from "react";
import { createProject } from "@/features/admin/projects/actions";
import type { AdminActionState } from "@/features/admin/lib/action-state";

const initialState: AdminActionState = {};
const inputClass =
  "mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

export function ProjectCreateForm() {
  const [state, formAction, pending] = useActionState(createProject, initialState);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium text-slate-700">
        Project name
        <input className={inputClass} maxLength={120} name="title" required />
      </label>
      <label className="text-sm font-medium text-slate-700">
        Client name
        <input className={inputClass} maxLength={120} name="clientName" required />
      </label>
      <label className="text-sm font-medium text-slate-700">
        Client email <span className="font-normal text-slate-400">optional</span>
        <input className={inputClass} maxLength={254} name="clientEmail" type="email" />
      </label>
      <label className="text-sm font-medium text-slate-700">
        Project lead <span className="font-normal text-slate-400">optional</span>
        <input className={inputClass} maxLength={120} name="assignedTo" />
      </label>
      <label className="text-sm font-medium text-slate-700 sm:col-span-2">
        Project description
        <textarea
          className={`${inputClass} min-h-24 resize-y`}
          maxLength={6000}
          name="description"
          required
          rows={3}
        />
      </label>
      <label className="text-sm font-medium text-slate-700">
        Initial status
        <select className={inputClass} defaultValue="REQUESTED" name="status">
          <option value="REQUESTED">Requested</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="IN_PROGRESS">Building</option>
          <option value="ON_HOLD">On hold</option>
        </select>
      </label>
      <div className="flex items-end">
        <p className="pb-2 text-xs leading-5 text-slate-500">
          Frontend and backend tracking tasks are added automatically.
        </p>
      </div>

      {state.error && (
        <p className="sm:col-span-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {state.error}
        </p>
      )}
      <div className="sm:col-span-2">
        <button
          className="min-h-11 rounded-xl bg-[#082443] px-5 text-sm font-semibold text-white transition hover:bg-cyan-900 disabled:cursor-wait disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          {pending ? "Creating…" : "Create project"}
        </button>
      </div>
    </form>
  );
}
