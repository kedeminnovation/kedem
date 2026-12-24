import Link from "next/link";
import { AdminSignOutButton } from "@/features/admin/components/admin-sign-out-button";
import type { VisitorAnalyticsReport } from "@/features/admin/analytics/types";

function formatMonth(month: string) {
  return new Intl.DateTimeFormat("en-NP", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00.000Z`));
}

function formatLastSeen(value: string) {
  return new Intl.DateTimeFormat("en-NP", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kathmandu",
  }).format(new Date(value));
}

function SummaryCard({
  label,
  value,
  note,
}: {
  label: string;
  value: number;
  note: string;
}) {
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,35,65,0.035)]">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-semibold tabular-nums text-slate-950">{value.toLocaleString("en-NP")}</p>
      <p className="mt-2 text-xs text-slate-400">{note}</p>
    </article>
  );
}

export function VisitorAnalyticsWorkspace({
  report,
}: {
  report: VisitorAnalyticsReport;
}) {
  return (
    <main className="min-h-screen bg-[#f4f7fb] px-4 py-5 text-slate-900 sm:px-7 sm:py-8">
      <div className="mx-auto max-w-[88rem]">
        <header className="mb-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link className="text-sm font-medium text-cyan-800 hover:text-cyan-950" href="/admin">
              ← Dashboard
            </Link>
            <p className="mt-4 text-sm font-medium text-cyan-800">Private website analytics</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-[-0.045em] text-slate-950">
              Visitors
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Visits are grouped by IP address, with a new visit counted after 30 minutes of inactivity.
            </p>
          </div>
          <AdminSignOutButton />
        </header>

        <section aria-label="Visitor totals" className="grid gap-4 sm:grid-cols-3">
          <SummaryCard label="Total visits" value={report.totalVisits} note="Past 12 months" />
          <SummaryCard label="Unique IP addresses" value={report.uniqueIpCount} note="Past 12 months" />
          <SummaryCard label="Visits this month" value={report.visitsThisMonth} note="Nepal time" />
        </section>

        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_20px_rgba(15,35,65,0.035)]">
          <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
            <h2 className="font-semibold text-slate-900">Visits by IP address</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Full IP addresses are visible only to verified admins and are automatically removed after 12 months.
            </p>
          </div>
          {report.visitors.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-slate-500">
              No visitor sessions have been recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[42rem] text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 sm:px-6">IP address</th>
                    <th className="px-5 py-3">Total visits</th>
                    <th className="px-5 py-3">Monthly counts</th>
                    <th className="px-5 py-3 sm:px-6">Last seen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {report.visitors.map((visitor) => (
                    <tr key={visitor.ipAddress} className="align-top">
                      <td className="px-5 py-4 font-mono text-xs text-slate-800 sm:px-6">
                        {visitor.ipAddress}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex min-w-8 justify-center rounded-full bg-cyan-50 px-2.5 py-1 font-semibold tabular-nums text-cyan-900">
                          {visitor.totalVisits}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <ul className="flex flex-wrap gap-2">
                          {visitor.months.map((month) => (
                            <li
                              className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs text-slate-700"
                              key={month.month}
                            >
                              {formatMonth(month.month)}: <strong>{month.visits}</strong>
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500 sm:px-6">
                        {formatLastSeen(visitor.lastSeenAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <p className="mt-4 text-center text-xs text-slate-400">
          Showing the most-visited 100 IP addresses from the past 12 months.
        </p>
      </div>
    </main>
  );
}
