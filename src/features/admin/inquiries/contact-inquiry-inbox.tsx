"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AdminSignOutButton } from "@/features/admin/components/admin-sign-out-button";
import type { AdminActionState } from "@/features/admin/lib/action-state";
import {
  deleteContactInquiry,
  updateContactInquiryStatus,
} from "@/features/admin/inquiries/actions";
import {
  contactInquiryStatusLabels,
  type ContactInquiryStatusValue,
  type ContactInquiryView,
} from "@/features/admin/inquiries/types";

const initialState: AdminActionState = {};
const statusValues: ContactInquiryStatusValue[] = ["NEW", "CONTACTED", "CLOSED"];

const statusStyles: Record<ContactInquiryStatusValue, string> = {
  NEW: "bg-cyan-100 text-cyan-900",
  CONTACTED: "bg-amber-100 text-amber-900",
  CLOSED: "bg-emerald-100 text-emerald-900",
};

const selectClass =
  "min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function InquiryCard({ inquiry }: { inquiry: ContactInquiryView }) {
  const [state, formAction, pending] = useActionState(
    updateContactInquiryStatus.bind(null, inquiry.id),
    initialState,
  );
  const [deleteState, deleteFormAction, deletePending] = useActionState(
    deleteContactInquiry.bind(null, inquiry.id),
    initialState,
  );

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,35,65,0.035)] sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-slate-950">{inquiry.name}</h2>
            <span className={`rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ${statusStyles[inquiry.status]}`}>
              {contactInquiryStatusLabels[inquiry.status]}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Customer number: {inquiry.customerNumber} · Received {formatDate(inquiry.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <form action={formAction} className="flex items-center gap-2">
            <label className="sr-only" htmlFor={`inquiry-status-${inquiry.id}`}>Inquiry status</label>
            <select
              className={selectClass}
              defaultValue={inquiry.status}
              disabled={pending || deletePending}
              id={`inquiry-status-${inquiry.id}`}
              name="status"
            >
              {statusValues.map((status) => (
                <option key={status} value={status}>{contactInquiryStatusLabels[status]}</option>
              ))}
            </select>
            <button
              className="min-h-10 rounded-lg bg-[#082443] px-3 text-xs font-semibold text-white hover:bg-cyan-900 disabled:cursor-wait disabled:opacity-60"
              disabled={pending || deletePending}
              type="submit"
            >
              {pending ? "Saving…" : "Update"}
            </button>
          </form>
          <form
            action={deleteFormAction}
            className="flex items-center"
            onSubmit={(event) => {
              if (!window.confirm(`Permanently delete ${inquiry.name}'s inquiry? This cannot be undone.`)) {
                event.preventDefault();
              }
            }}
          >
            <button
              className="min-h-10 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-800 hover:bg-rose-50 disabled:cursor-wait disabled:opacity-60"
              disabled={deletePending || pending}
              type="submit"
            >
              {deletePending ? "Deleting…" : "Delete inquiry"}
            </button>
          </form>
        </div>
      </header>

      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Contact email</dt>
          <dd className="mt-1 text-sm text-slate-700">
            {inquiry.contactEmail ? (
              <a className="font-medium text-cyan-800 hover:underline" href={`mailto:${inquiry.contactEmail}`}>
                {inquiry.contactEmail}
              </a>
            ) : "Not provided"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Address</dt>
          <dd className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{inquiry.address}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Project details</dt>
          <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
            {inquiry.projectDescription}
          </dd>
        </div>
      </dl>

      {state.error && <p className="mt-4 text-sm text-red-700" role="alert">{state.error}</p>}
      {state.success && <p className="mt-4 text-sm text-emerald-700" role="status">{state.success}</p>}
      {deleteState.error && <p className="mt-4 text-sm text-red-700" role="alert">{deleteState.error}</p>}
    </article>
  );
}

export function ContactInquiryInbox({ inquiries }: { inquiries: ContactInquiryView[] }) {
  const newCount = inquiries.filter((inquiry) => inquiry.status === "NEW").length;

  return (
    <main className="min-h-screen bg-[#f4f7fb] px-4 py-5 text-slate-900 sm:px-7 sm:py-8">
      <div className="mx-auto max-w-[88rem]">
        <header className="mb-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link className="text-sm font-medium text-cyan-800 hover:text-cyan-950" href="/admin">
              ← Dashboard
            </Link>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-semibold tracking-[-0.045em] text-slate-950">
                Project inquiries
              </h1>
              <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-semibold text-cyan-900">
                {newCount} new
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              Contact form submissions are saved here and emailed to the team.
            </p>
            <Link className="mt-3 inline-block text-sm font-medium text-cyan-800 hover:underline" href="/admin/messages">
              Open guest chats →
            </Link>
          </div>
          <AdminSignOutButton />
        </header>

        <div className="space-y-4">
          {inquiries.map((inquiry) => (
            <InquiryCard inquiry={inquiry} key={inquiry.id} />
          ))}
          {inquiries.length === 0 && (
            <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
              <h2 className="font-semibold text-slate-800">No contact inquiries yet</h2>
              <p className="mt-1 text-sm text-slate-500">
                New submissions from the Contact us form will appear here.
              </p>
            </section>
          )}
          {inquiries.length === 100 && (
            <p className="text-center text-xs text-slate-400">
              Showing the 100 most recent inquiries.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
