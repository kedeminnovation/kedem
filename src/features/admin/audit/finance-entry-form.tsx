"use client";

import { useActionState } from "react";
import { saveFinanceEntry } from "@/features/admin/audit/actions";
import type { FinanceEntrySummary } from "@/features/admin/audit/types";
import type { AdminActionState } from "@/features/admin/lib/action-state";

const initialState: AdminActionState = {};
const inputClass =
  "mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

function localDateValue() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
}

export function FinanceEntryForm({
  entry,
  onCancel,
}: {
  entry: FinanceEntrySummary | null;
  onCancel?: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    saveFinanceEntry.bind(null, entry?.id ?? null),
    initialState,
  );

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium text-slate-700">
        Type
        <select className={inputClass} defaultValue={entry?.type ?? "INCOME"} name="type">
          <option value="INCOME">Income</option>
          <option value="EXPENSE">Expense</option>
        </select>
      </label>
      <label className="text-sm font-medium text-slate-700">
        Amount (NPR)
        <input
          className={inputClass}
          defaultValue={entry?.amount.toFixed(2) ?? ""}
          inputMode="decimal"
          max="999999999999.99"
          min="0.01"
          name="amount"
          placeholder="0.00"
          required
          step="0.01"
          type="number"
        />
      </label>
      <label className="text-sm font-medium text-slate-700">
        Date
        <input
          className={inputClass}
          defaultValue={entry?.entryDate.slice(0, 10) ?? localDateValue()}
          name="entryDate"
          required
          type="date"
        />
      </label>
      <label className="text-sm font-medium text-slate-700">
        Category
        <input
          className={inputClass}
          defaultValue={entry?.category ?? ""}
          maxLength={80}
          name="category"
          placeholder="e.g. Client project, hosting, salary"
          required
        />
      </label>
      <label className="text-sm font-medium text-slate-700 sm:col-span-2">
        Received from / paid to
        <input
          className={inputClass}
          defaultValue={entry?.counterparty ?? ""}
          maxLength={120}
          name="counterparty"
          placeholder="Client, vendor, or other source"
          required
        />
      </label>
      <label className="text-sm font-medium text-slate-700 sm:col-span-2">
        Description
        <textarea
          className={`${inputClass} min-h-20 resize-y`}
          defaultValue={entry?.description ?? ""}
          maxLength={2000}
          name="description"
          placeholder="What was this money received or spent for?"
          required
          rows={3}
        />
      </label>

      {state.error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 sm:col-span-2" role="alert">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 sm:col-span-2" role="status">
          {state.success}
        </p>
      )}
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <button
          className="min-h-11 rounded-xl bg-[#082443] px-5 text-sm font-semibold text-white transition hover:bg-cyan-900 disabled:cursor-wait disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          {pending ? "Saving…" : entry ? "Save changes" : "Add entry"}
        </button>
        {onCancel && (
          <button
            className="min-h-11 rounded-xl border border-slate-300 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
