import { Suspense } from "react";
import { redirect } from "next/navigation";
import { VisitorAnalyticsWorkspace } from "@/features/admin/analytics/visitor-analytics-workspace";
import { getVisitorAnalyticsReport, purgeExpiredVisitorSessions } from "@/features/admin/analytics/data";
import { getAuthConfigurationError } from "@/lib/auth-config";
import { getVerifiedAdminSession } from "@/lib/admin-session";

export default function AdminAnalyticsPage() {
  return (
    <Suspense fallback={<div aria-label="Loading analytics" className="min-h-screen animate-pulse bg-[#f4f7fb]" />}>
      <AdminAnalyticsPageContent />
    </Suspense>
  );
}

async function AdminAnalyticsPageContent() {
  if (getAuthConfigurationError()) redirect("/admin/login");
  if (!(await getVerifiedAdminSession())) redirect("/admin/login");

  await purgeExpiredVisitorSessions();
  const report = await getVisitorAnalyticsReport();

  return <VisitorAnalyticsWorkspace report={report} />;
}
