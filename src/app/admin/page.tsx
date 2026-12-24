import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/features/admin/components/admin-dashboard";
import { getAuthConfigurationError } from "@/lib/auth-config";
import { getVerifiedAdminSession } from "@/lib/admin-session";
import { getPrisma } from "@/lib/prisma";
import { getVisitorAnalyticsSummary } from "@/features/admin/analytics/data";
import type { FinanceTotals } from "@/features/admin/audit/types";
import type { ProjectStatusCounts } from "@/features/admin/projects/types";

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminPageContent />
    </Suspense>
  );
}

async function AdminPageContent() {
  if (getAuthConfigurationError()) redirect("/admin/login");
  if (!(await getVerifiedAdminSession())) redirect("/admin/login");
  const prisma = getPrisma();
  const [
    guestChatCount,
    projectsByStatus,
    deletedProjectCount,
    newInquiryCount,
    financeTotalsByType,
    visitorSummary,
  ] = await Promise.all([
    prisma.chatConversation.count(),
    prisma.project.groupBy({
      by: ["status"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    prisma.project.count({ where: { deletedAt: { not: null } } }),
    prisma.contactInquiry.count({ where: { status: "NEW" } }),
    prisma.financeEntry.groupBy({
      by: ["type"],
      _sum: { amount: true },
    }),
    getVisitorAnalyticsSummary(),
  ]);
  const projectStatusCounts: ProjectStatusCounts = {
    REQUESTED: 0,
    CONFIRMED: 0,
    IN_PROGRESS: 0,
    ON_HOLD: 0,
    COMPLETED: 0,
    CANCELLED: 0,
    DELETED: deletedProjectCount,
  };
  for (const project of projectsByStatus) {
    projectStatusCounts[project.status] = project._count._all;
  }
  const financeTotals: FinanceTotals = { income: 0, expense: 0 };
  for (const entry of financeTotalsByType) {
    financeTotals[entry.type === "INCOME" ? "income" : "expense"] = Number(
      entry._sum.amount ?? 0,
    );
  }

  return (
    <AdminDashboard
      financeTotals={financeTotals}
      guestChatCount={guestChatCount}
      newInquiryCount={newInquiryCount}
      projectStatusCounts={projectStatusCounts}
      uniqueVisitorCount={visitorSummary.uniqueIpCount}
      visitorVisitsThisMonth={visitorSummary.visitsThisMonth}
    />
  );
}

function AdminLoading() {
  return <div aria-label="Loading dashboard" className="min-h-screen animate-pulse bg-[#f4f7fb]" />;
}
