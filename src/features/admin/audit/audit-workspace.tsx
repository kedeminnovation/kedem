"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AdminSignOutButton } from "@/features/admin/components/admin-sign-out-button";
import { deleteFinanceEntry } from "@/features/admin/audit/actions";
import { FinanceEntryForm } from "@/features/admin/audit/finance-entry-form";
import {
  formatNpr,
  type FinanceCategoryTotal,
  type FinanceEntrySummary,
  type FinanceEntryTypeValue,
  type FinanceTotals,
} from "@/features/admin/audit/types";
import type { AdminActionState } from "@/features/admin/lib/action-state";

const initialState: AdminActionState = {};
type EntryFilter = "ALL" | FinanceEntryTypeValue;

function formatEntryDate(value: string) {
  return new Intl.DateTimeFormat("en-NP", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${value.slice(0, 10)}T00:00:00.000Z`));
}

function CategoryBreakdown({
  title,
  type,
  categories,
  total,
}: {
  title: string;
  type: FinanceEntryTypeValue;
  categories: FinanceCategoryTotal[];
  total: number;
}) {
  const rows = categories
    .filter((category) => category.type === type)
    .sort((a, b) => b.amount - a.amount);
  const barColor = type === "INCOME" ? "bg-emerald-500" : "bg-rose-500";

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,35,65,0.035)] sm:p-6">
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500">
          No records yet.
        </p>
      ) : (
        <ul className="mt-4 space-y-4">
          {rows.map((row) => {
            const percentage = total > 0 ? (row.amount / total) * 100 : 0;
            return (
              <li key={row.category}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium text-slate-700">{row.category}</span>
                  <span className="shrink-0 tabular-nums text-slate-600">{formatNpr(row.amount)}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${barColor}`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function FinanceEntryRow({
  entry,
  onEdit,
}: {
  entry: FinanceEntrySummary;
  onEdit: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    deleteFinanceEntry.bind(null, entry.id),
    initialState,
  );
  const isIncome = entry.type === "INCOME";

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ${
                isIncome ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
              }`}
            >
              {isIncome ? "Income" : "Expense"}
            </span>
            <span className="text-xs text-slate-500">{formatEntryDate(entry.entryDate)}</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[0.68rem] font-medium text-slate-600">
              {entry.category}
            </span>
          </div>
          <h3 className="mt-2 font-semibold text-slate-900">{entry.description}</h3>
          <p className="mt-1 text-sm text-slate-500">
            {isIncome ? "Received from" : "Paid to"} {entry.counterparty}
          </p>
        </div>
        <p className={`text-lg font-semibold tabular-nums ${isIncome ? "text-emerald-700" : "text-rose-700"}`}>
          {isIncome ? "+" : "−"}{formatNpr(entry.amount)}
        </p>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex gap-2">
          <button
            className="min-h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            onClick={onEdit}
            type="button"
          >
            Edit
          </button>
          <form
            action={formAction}
            onSubmit={(event) => {
              if (!window.confirm(`Delete this ${isIncome ? "income" : "expense"} entry?`)) {
                event.preventDefault();
              }
            }}
          >
            <button
              className="min-h-9 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-800 hover:bg-rose-50 disabled:cursor-wait disabled:opacity-60"
              disabled={pending}
              type="submit"
            >
              {pending ? "Deleting…" : "Delete"}
            </button>
          </form>
        </div>
        {state.error && <p className="text-sm text-red-700" role="alert">{state.error}</p>}
      </div>
    </article>
  );
}

export function AuditWorkspace({
  entries,
  categories,
  totals,
  totalEntryCount,
}: {
  entries: FinanceEntrySummary[];
  categories: FinanceCategoryTotal[];
  totals: FinanceTotals;
  totalEntryCount: number;
}) {
  const [filter, setFilter] = useState<EntryFilter>("ALL");
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<FinanceEntrySummary | null>(null);
  const visibleEntries =
    filter === "ALL" ? entries : entries.filter((entry) => entry.type === filter);
  const balance = totals.income - totals.expense;
  const formEntry = editingEntry;

  return (
    <main className="min-h-screen bg-[#f4f7fb] px-4 py-5 text-slate-900 sm:px-7 sm:py-8">
      <div className="mx-auto max-w-[88rem]">
        <header className="mb-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link className="text-sm font-medium text-cyan-800 hover:text-cyan-950" href="/admin">
              ← Dashboard
            </Link>
            <p className="mt-4 text-sm font-medium text-cyan-800">Private finance ledger</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-[-0.045em] text-slate-950">
              Audit
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Record money received and spent, including its category and who it came from or went to.
            </p>
          </div>
          <AdminSignOutButton />
        </header>

        <section aria-label="All-time finance totals" className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total income", value: totals.income, color: "text-emerald-700" },
            { label: "Total expenses", value: totals.expense, color: "text-rose-700" },
            { label: "Net balance", value: balance, color: "text-slate-900" },
          ].map((item) => (
            <article
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,35,65,0.035)] sm:p-6"
              key={item.label}
            >
              <p className="text-sm font-medium text-slate-500">{item.label} · NPR</p>
              <p className={`mt-3 text-2xl font-semibold tabular-nums ${item.color}`}>
                {formatNpr(item.value)}
              </p>
            </article>
          ))}
        </section>

        <section className="mt-5 grid gap-5 xl:grid-cols-2">
          <CategoryBreakdown
            categories={categories}
            title="Income by category"
            total={totals.income}
            type="INCOME"
          />
          <CategoryBreakdown
            categories={categories}
            title="Expenses by category"
            total={totals.expense}
            type="EXPENSE"
          />
        </section>

        <section className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,35,65,0.035)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Transactions</h2>
              <p className="mt-1 text-sm text-slate-500">
                {totalEntryCount} {totalEntryCount === 1 ? "entry" : "entries"} recorded · NPR
              </p>
            </div>
            <button
              className="min-h-10 rounded-xl bg-[#082443] px-4 text-sm font-semibold text-white transition hover:bg-cyan-900"
              onClick={() => {
                setEditingEntry(null);
                setShowForm((open) => !open);
              }}
              type="button"
            >
              {showForm && !editingEntry ? "Close form" : "Add transaction"}
            </button>
          </div>

          {(showForm || editingEntry) && (
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
              <h3 className="mb-4 text-sm font-semibold text-slate-900">
                {formEntry ? "Edit transaction" : "New transaction"}
              </h3>
              <FinanceEntryForm
                entry={formEntry}
                key={formEntry?.id ?? "new-entry"}
                onCancel={() => {
                  setEditingEntry(null);
                  setShowForm(false);
                }}
              />
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            {(["ALL", "INCOME", "EXPENSE"] as const).map((value) => (
              <button
                aria-pressed={filter === value}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  filter === value
                    ? "border-cyan-800 bg-cyan-900 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-cyan-200 hover:text-cyan-900"
                }`}
                key={value}
                onClick={() => setFilter(value)}
                type="button"
              >
                {value === "ALL" ? "All" : value === "INCOME" ? "Income" : "Expenses"}
              </button>
            ))}
          </div>

          {totalEntryCount > entries.length && (
            <p className="mt-4 text-xs text-slate-500">
              Showing the latest {entries.length} entries. Totals include all records.
            </p>
          )}

          <div className="mt-4 space-y-3">
            {visibleEntries.map((entry) => (
              <FinanceEntryRow
                entry={entry}
                key={entry.id}
                onEdit={() => {
                  setEditingEntry(entry);
                  setShowForm(false);
                }}
              />
            ))}
            {visibleEntries.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-300 px-5 py-12 text-center">
                <h3 className="font-semibold text-slate-800">
                  {entries.length === 0 ? "No transactions yet" : "No matching transactions"}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {entries.length === 0
                    ? "Add an income or expense entry to start tracking your cash flow."
                    : "Choose another filter to see other entries."}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
