"use client";

import { useActionState } from "react";
import { saveSiteContent } from "@/features/admin/actions";
import type { AdminActionState } from "@/features/admin/lib/action-state";
import type { SiteContent } from "@/features/marketing/lib/site-content";

const initialState: AdminActionState = {};

export function SiteContentEditor({ content }: { content: SiteContent }) {
  const [state, formAction, pending] = useActionState(saveSiteContent, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <label className="block">
        <span className="mb-2 block text-sm font-medium text-slate-800">
          Homepage content
        </span>
        <span className="mb-3 block text-sm leading-6 text-slate-500">
          Edit the JSON to update the hero, services, company details, projects,
          testimonials, team, insights, and contact information. Keep the
          existing field names and structure; URLs must use HTTPS.
        </span>
        <textarea
          autoCapitalize="off"
          autoComplete="off"
          className="min-h-[34rem] w-full rounded-xl border border-slate-300 bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-100 shadow-inner outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 sm:text-sm"
          defaultValue={JSON.stringify(content, null, 2)}
          name="contentJson"
          spellCheck={false}
          required
        />
      </label>

      {state.error && (
        <p
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800"
          role="alert"
        >
          {state.error}
        </p>
      )}
      {state.success && (
        <p
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-800"
          role="status"
        >
          {state.success}
        </p>
      )}

      <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-slate-500">
          The public site only publishes content that passes the server-side
          schema validation.
        </p>
        <button
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#082443] px-5 text-sm font-semibold text-white transition hover:bg-cyan-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 disabled:cursor-wait disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          {pending ? "Saving…" : "Save homepage"}
        </button>
      </div>
    </form>
  );
}
