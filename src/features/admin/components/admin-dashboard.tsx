import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AdminSignOutButton } from "@/features/admin/components/admin-sign-out-button";
import { FinanceSummaryCard } from "@/features/admin/audit/finance-summary-card";
import type { FinanceTotals } from "@/features/admin/audit/types";
import type {
  ProjectStatusCounts,
  ProjectStatusValue,
} from "@/features/admin/projects/types";

const navigation = [
  { label: "Overview", icon: "overview", active: true },
  { label: "Projects", icon: "projects", href: "/admin/projects" },
  { label: "Services", icon: "services" },
  { label: "Messages", icon: "enquiries", href: "/admin/messages" },
  { label: "Project inquiries", icon: "enquiries", href: "/admin/inquiries" },
  { label: "Analytics", icon: "visitors", href: "/admin/analytics" },
  { label: "Audit", icon: "audit", href: "/admin/audit" },
  { label: "Website content", icon: "content", href: "/admin/content" },
] as const;

const metrics = [
  {
    label: "Guest chats",
    value: "—",
    note: "Saved in Neon",
    icon: "enquiries",
    tone: "violet",
    href: "/admin/messages",
  },
  {
    label: "New inquiries",
    value: "—",
    note: "Contact form submissions",
    icon: "enquiries",
    tone: "blue",
    href: "/admin/inquiries",
  },
  {
    label: "Visitors",
    value: "—",
    note: "Visits and IP history",
    icon: "visitors",
    tone: "cyan",
    href: "/admin/analytics",
  },
  {
    label: "Published services",
    value: "—",
    note: "Live data not connected",
    icon: "services",
    tone: "blue",
  },
  {
    label: "Website pages",
    value: "—",
    note: "Live data not connected",
    icon: "content",
    tone: "amber",
    href: "/admin/content",
  },
] as const;

type DashboardIconName =
  | "overview"
  | "projects"
  | "services"
  | "audit"
  | "visitors"
  | "enquiries"
  | "content"
  | "settings"
  | "external"
  | "arrow";

type DashboardMetric = {
  label: string;
  value: string;
  note: string;
  icon: DashboardIconName;
  tone: "cyan" | "violet" | "blue" | "amber";
  href?: string;
};

function DashboardIcon({
  name,
  className = "h-5 w-5",
}: {
  name: DashboardIconName;
  className?: string;
}) {
  const paths: Record<DashboardIconName, ReactNode> = {
    overview: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    projects: (
      <>
        <rect x="3" y="5" width="18" height="15" rx="2" />
        <path d="M8 5V3h8v2M3 10h18m-11 0v2h4v-2" />
      </>
    ),
    services: (
      <>
        <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
        <path d="m4.5 7.7 7.5 4.4 7.5-4.4M12 12v8.5" />
      </>
    ),
    audit: (
      <>
        <path d="M4 19V5m0 14h16" />
        <path d="m7 15 3-4 3 2 5-7" />
        <circle cx="18" cy="6" r="1" />
      </>
    ),
    visitors: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20v-1a6 6 0 0 1 12 0v1M16 11a3 3 0 1 0-1.6-5.5M18 14a5 5 0 0 1 3 4v2" />
      </>
    ),
    enquiries: (
      <>
        <path d="M4 5h16v12H8l-4 4V5Z" />
        <path d="M8 9h8m-8 4h5" />
      </>
    ),
    content: (
      <>
        <path d="M5 3h10l4 4v14H5V3Z" />
        <path d="M14 3v5h5M8 12h8m-8 4h8" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="m19.4 15 .1.1 1.1.9-1.1 1.9-1.4-.5a7.8 7.8 0 0 1-1.5.9l-.2 1.5h-2.2l-.2-1.5a7.8 7.8 0 0 1-1.5-.9l-1.4.5L10 16l1.1-.9a7.2 7.2 0 0 1 0-1.8L10 12.4l1.1-1.9 1.4.5a7.8 7.8 0 0 1 1.5-.9l.2-1.5h2.2l.2 1.5a7.8 7.8 0 0 1 1.5.9l1.4-.5 1.1 1.9-1.1.9a7.2 7.2 0 0 1-.1 1.7Z" />
      </>
    ),
    external: (
      <>
        <path d="M14 4h6v6m-1-5-9 9" />
        <path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" />
      </>
    ),
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  };

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {paths[name]}
    </svg>
  );
}

function SidebarNavigation({ mobile = false }: { mobile?: boolean }) {
  return (
    <nav aria-label={mobile ? "Mobile dashboard navigation" : "Dashboard navigation"}>
      <p className="mb-3 px-3 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
        Workspace
      </p>
      <div className="space-y-1">
        {navigation.map((item) =>
          "active" in item && item.active ? (
            <Link
              aria-current="page"
              className="flex items-center gap-3 rounded-xl bg-cyan-300/10 px-3 py-2.5 text-sm font-medium text-cyan-200 ring-1 ring-inset ring-cyan-200/10"
              href="/admin"
              key={item.label}
            >
              <DashboardIcon className="h-[1.1rem] w-[1.1rem]" name={item.icon} />
              {item.label}
            </Link>
          ) : "href" in item ? (
            <Link
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
              href={item.href}
              key={item.label}
            >
              <DashboardIcon className="h-[1.1rem] w-[1.1rem]" name={item.icon} />
              {item.label}
            </Link>
          ) : (
            <button
              className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-slate-400 opacity-75"
              disabled
              key={item.label}
              title="This module will be available in a future step"
              type="button"
            >
              <DashboardIcon className="h-[1.1rem] w-[1.1rem]" name={item.icon} />
              <span className="flex-1">{item.label}</span>
              <span className="text-[0.58rem] font-medium uppercase tracking-wide text-slate-500">
                Soon
              </span>
            </button>
          ),
        )}
      </div>
      <p className="mb-3 mt-8 px-3 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-500">
        Preferences
      </p>
      <button
        className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-slate-400 opacity-75"
        disabled
        title="Settings will be available in a future step"
        type="button"
      >
        <DashboardIcon className="h-[1.1rem] w-[1.1rem]" name="settings" />
        Settings
        <span className="ml-auto text-[0.58rem] font-medium uppercase tracking-wide text-slate-500">
          Soon
        </span>
      </button>
      {mobile && (
        <Link
          className="mt-5 flex items-center gap-3 rounded-xl border border-white/10 px-3 py-2.5 text-sm text-slate-300"
          href="/"
        >
          <DashboardIcon className="h-[1.1rem] w-[1.1rem]" name="external" />
          View public website
        </Link>
      )}
    </nav>
  );
}

function AdminSidebar() {
  return (
    <aside className="hidden min-h-screen w-[17rem] shrink-0 flex-col border-r border-white/[0.07] bg-[#07152b] px-5 py-6 text-white lg:flex">
      <Link
        aria-label="Kedem Innovation dashboard home"
        className="mb-10 flex items-center gap-3 px-2"
        href="/admin"
      >
        <Image
          alt=""
          className="h-10 w-9 object-contain"
          height={46}
          src="/images/kedem-mark.png"
          width={40}
        />
        <span className="flex flex-col leading-none">
          <strong className="text-sm font-semibold tracking-[0.18em]">
            KEDEM
          </strong>
          <span className="mt-1 text-[0.55rem] tracking-[0.32em] text-cyan-300">
            INNOVATION
          </span>
        </span>
      </Link>
      <div className="mb-8 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-3.5">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-cyan-300 to-blue-400 text-xs font-bold text-[#07152b]">
            SA
          </span>
          <span>
            <strong className="block text-xs font-medium text-white">
              Super Admin
            </strong>
            <span className="mt-1 block text-[0.65rem] text-slate-400">
              Workspace owner
            </span>
          </span>
          <span className="ml-auto h-2 w-2 rounded-full bg-amber-300" />
        </div>
      </div>
      <SidebarNavigation />
      <div className="mt-auto border-t border-white/[0.08] pt-5">
        <Link
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
          href="/"
        >
          <DashboardIcon className="h-[1.1rem] w-[1.1rem]" name="external" />
          View public website
        </Link>
        <p className="mt-4 px-3 text-[0.65rem] text-slate-600">
          Kedem Innovation · Content management
        </p>
      </div>
    </aside>
  );
}

function MetricCard({
  metric,
}: {
  metric: DashboardMetric;
}) {
  const tones = {
    cyan: "bg-cyan-50 text-cyan-700 ring-cyan-100",
    violet: "bg-violet-50 text-violet-700 ring-violet-100",
    blue: "bg-blue-50 text-blue-700 ring-blue-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
  };

  const content = (
    <>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-600">{metric.label}</p>
          <p className="mt-5 text-3xl font-semibold tracking-[-0.04em] text-slate-900">
            {metric.value}
          </p>
        </div>
        <span
          className={`grid h-10 w-10 place-items-center rounded-xl ring-1 ring-inset ${tones[metric.tone]}`}
        >
          <DashboardIcon className="h-5 w-5" name={metric.icon} />
        </span>
      </div>
      <p className="mt-4 flex items-center gap-2 text-xs text-slate-400">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
        {metric.note}
      </p>
    </>
  );
  const cardClassName =
    "rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,35,65,0.035)] sm:p-6";

  return metric.href ? (
    <Link
      className={`${cardClassName} block transition hover:border-cyan-200 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700`}
      href={metric.href}
    >
      {content}
    </Link>
  ) : (
    <article className={cardClassName}>{content}</article>
  );
}

const projectStatusItems: {
  filter: ProjectStatusValue | "DELETED";
  label: string;
}[] = [
  { filter: "REQUESTED", label: "Requested" },
  { filter: "CONFIRMED", label: "Confirmed" },
  { filter: "IN_PROGRESS", label: "Ongoing" },
  { filter: "ON_HOLD", label: "On hold" },
  { filter: "COMPLETED", label: "Completed" },
  { filter: "CANCELLED", label: "Cancelled / rejected" },
  { filter: "DELETED", label: "Deleted" },
];

function ProjectMetricCard({ counts }: { counts: ProjectStatusCounts }) {
  const totalCount = Object.values(counts).reduce((total, count) => total + count, 0);

  return (
    <article className="relative cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,35,65,0.035)] transition hover:border-cyan-200 hover:shadow-md sm:col-span-2 sm:p-6 xl:col-span-2">
      <Link
        aria-label="Open all projects"
        className="absolute inset-0 z-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
        href="/admin/projects"
      />
      <div className="relative z-10 flex items-start justify-between pointer-events-none">
        <div>
          <p className="text-sm font-medium text-slate-600">Projects</p>
          <p className="mt-5 text-3xl font-semibold tracking-[-0.04em] text-slate-900">
            {totalCount}
          </p>
        </div>
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-50 text-cyan-700 ring-1 ring-inset ring-cyan-100">
          <DashboardIcon className="h-5 w-5" name="projects" />
        </span>
      </div>
      <div className="relative z-10 mt-4 grid grid-cols-2 gap-2">
        {projectStatusItems.map((item) => (
          <Link
            className="relative z-10 flex min-h-9 items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/80 px-2.5 py-1.5 text-xs text-slate-600 transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-700"
            href={`/admin/projects?filter=${item.filter}`}
            key={item.filter}
          >
            <span>{item.label}</span>
            <strong className="tabular-nums text-slate-900">{counts[item.filter]}</strong>
          </Link>
        ))}
      </div>
      <p className="relative z-10 pointer-events-none mt-4 text-xs text-slate-400">
        Click a status to open its project list.
      </p>
    </article>
  );
}

function AdminDashboard({
  guestChatCount,
  newInquiryCount,
  projectStatusCounts,
  financeTotals,
  uniqueVisitorCount,
  visitorVisitsThisMonth,
}: {
  guestChatCount: number;
  newInquiryCount: number;
  projectStatusCounts: ProjectStatusCounts;
  financeTotals: FinanceTotals;
  uniqueVisitorCount: number;
  visitorVisitsThisMonth: number;
}) {
  const dashboardMetrics: DashboardMetric[] = metrics.map((metric) =>
    metric.label === "Guest chats"
      ? { ...metric, value: String(guestChatCount) }
      : metric.label === "New inquiries"
          ? { ...metric, value: String(newInquiryCount) }
          : metric.label === "Visitors"
            ? {
                ...metric,
                value: String(uniqueVisitorCount),
                note: `${visitorVisitsThisMonth} visits this month`,
              }
        : metric,
  );

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 lg:flex">
      <AdminSidebar />
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
          <div className="flex h-[4.5rem] items-center justify-between gap-4 px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <details className="group relative lg:hidden">
                <summary className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-xl border border-slate-200 text-slate-700 [&::-webkit-details-marker]:hidden">
                  <svg
                    aria-label="Open dashboard menu"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M4 7h16M4 12h16M4 17h16"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeWidth="1.7"
                    />
                  </svg>
                </summary>
                <div className="absolute left-0 top-full mt-3 w-72 rounded-2xl border border-slate-200 bg-[#07152b] p-4 text-white shadow-2xl">
                  <SidebarNavigation mobile />
                </div>
              </details>
              <div>
                <p className="text-[0.65rem] font-medium uppercase tracking-[0.16em] text-slate-400">
                  Kedem Innovation / Workspace
                </p>
                <h1 className="mt-0.5 text-base font-semibold tracking-[-0.02em] text-slate-900 sm:text-lg">
                  Overview
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="hidden items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[0.68rem] font-medium text-amber-800 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                Content editor connected
              </span>
              <span
                aria-label="Super Admin account preview"
                className="grid h-9 w-9 place-items-center rounded-full bg-[#0c2343] text-[0.68rem] font-semibold text-cyan-200 ring-2 ring-cyan-100"
              >
                SA
              </span>
              <AdminSignOutButton />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[90rem] px-5 py-8 sm:px-8 sm:py-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium text-cyan-800">
                Super Admin dashboard
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-slate-950 sm:text-4xl">
                Good morning
              </h2>
              <p className="mt-2 text-sm text-slate-500 sm:text-base">
                Here&apos;s your workspace at a glance.
              </p>
            </div>
            <Link
              className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-cyan-200 hover:text-cyan-800 focus-visible:outline-2 focus-visible:outline-cyan-700"
              href="/"
            >
              View public site <DashboardIcon className="h-4 w-4" name="external" />
            </Link>
          </div>

          <div
            className="mt-7 flex flex-col gap-3 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-cyan-50 px-4 py-4 sm:flex-row sm:items-center sm:px-5"
            role="status"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-blue-700 shadow-sm ring-1 ring-blue-100">
              <svg
                aria-hidden="true"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="M12 8v4m0 4h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.7"
                />
              </svg>
            </span>
            <p className="text-sm leading-6 text-slate-600">
              <strong className="font-semibold text-slate-900">
                Projects and website content are connected.
              </strong>{" "}
              Track project status, delivery progress, and assignees in the
              private Projects workspace.
            </p>
          </div>

          <section aria-label="Workspace metrics" className="mt-7">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800">
                Workspace summary
              </h3>
              <span className="text-xs text-slate-400">Live counts</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
              <ProjectMetricCard counts={projectStatusCounts} />
              {dashboardMetrics.map((metric) => (
                <MetricCard key={metric.label} metric={metric} />
              ))}
            </div>
            <FinanceSummaryCard totals={financeTotals} />
          </section>

          <div className="mt-7 grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,35,65,0.035)] sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Recent activity
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Updates from across your workspace
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[0.65rem] font-medium text-slate-500">
                  No live feed
                </span>
              </div>
              <div className="mt-6 flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 text-center">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-slate-400 shadow-sm ring-1 ring-slate-200">
                  <DashboardIcon className="h-5 w-5" name="overview" />
                </span>
                <p className="mt-4 text-sm font-medium text-slate-700">
                  Your activity will show up here
                </p>
                <p className="mt-1.5 max-w-sm text-xs leading-5 text-slate-500">
                  Connect the admin modules to see project updates, new
                  enquiries, and content changes in one place.
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,35,65,0.035)] sm:p-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Workspace setup
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  The foundations for managing your site
                </p>
              </div>
              <div className="mt-5 space-y-3">
                {[
                  ["01", "Secure sign-in", "Google + OTP setup pending"],
                  ["02", "Connect your content", "Services, projects, and pages"],
                  ["03", "Add your team", "Roles and access controls"],
                ].map(([number, title, description]) => (
                  <div
                    className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                    key={number}
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white text-[0.62rem] font-semibold text-cyan-800 shadow-sm ring-1 ring-slate-200">
                      {number}
                    </span>
                    <span>
                      <strong className="block text-xs font-medium text-slate-800">
                        {title}
                      </strong>
                      <span className="mt-1 block text-[0.68rem] text-slate-500">
                        {description}
                      </span>
                    </span>
                    <span className="ml-auto mt-1 h-2 w-2 shrink-0 rounded-full bg-slate-300" />
                  </div>
                ))}
              </div>
            </section>
          </div>

          <p className="mt-8 text-center text-xs text-slate-400">
            Kedem Innovation · Admin workspace
          </p>
        </main>
      </div>
    </div>
  );
}

export { AdminDashboard };
