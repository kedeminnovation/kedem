import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/features/admin/components/admin-dashboard";
import { getAuthConfigurationError } from "@/lib/auth-config";
import { getVerifiedAdminSession } from "@/lib/admin-session";
import { getPrisma } from "@/lib/prisma";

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
  const guestChatCount = await getPrisma().chatConversation.count();
  return <AdminDashboard guestChatCount={guestChatCount} />;
}

function AdminLoading() {
  return <div aria-label="Loading dashboard" className="min-h-screen animate-pulse bg-[#f4f7fb]" />;
}
