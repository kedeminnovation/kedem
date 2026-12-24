import Link from "next/link";
import { formatNpr, type FinanceTotals } from "@/features/admin/audit/types";

export function FinanceSummaryCard({ totals }: { totals: FinanceTotals }) {
  const totalFlow = totals.income + totals.expense;
  const incomeShare = totalFlow > 0 ? (totals.income / totalFlow) * 100 : 0;
  const chartBackground =
    totalFlow > 0
      ? `conic-gradient(#0f9f8f 0 ${incomeShare}%, #e85d75 ${incomeShare}% 100%)`
      : "conic-gradient(#e2e8f0 0 100%)";

  return (
    <Link
      className="group mt-4 grid gap-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,35,65,0.035)] transition hover:border-cyan-200 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-6"
      href="/admin/audit"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold text-slate-900">Income &amp; expenses</h4>
            <p className="mt-1 text-xs text-slate-500">All-time finance summary · NPR</p>
          </div>
          <span className="text-xs font-medium text-cyan-800 group-hover:underline">
            Open Audit →
          </span>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-500">Earned</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-emerald-700">
              {formatNpr(totals.income)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Spent</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-rose-700">
              {formatNpr(totals.expense)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Net</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-slate-900">
              {formatNpr(totals.income - totals.expense)}
            </p>
          </div>
        </div>
      </div>
      <div
        aria-label={`Income ${formatNpr(totals.income)}, expenses ${formatNpr(totals.expense)}`}
        className="relative mx-auto h-28 w-28 rounded-full sm:mx-0"
        role="img"
        style={{ background: chartBackground }}
      >
        <div className="absolute inset-3 grid place-items-center rounded-full bg-white text-center">
          <span className="text-[0.65rem] font-medium text-slate-500">Cash flow</span>
        </div>
      </div>
    </Link>
  );
}
