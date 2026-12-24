import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminChatInbox } from "@/features/chat/components/admin-chat-inbox";
import { loadAdminChatSnapshot } from "@/features/chat/queries";
import { getAuthConfigurationError } from "@/lib/auth-config";
import { getVerifiedAdminSession } from "@/lib/admin-session";

export default function AdminMessagesPage() {
  return (
    <Suspense fallback={<div aria-label="Loading messages" className="min-h-screen animate-pulse bg-[#f4f7fb]" />}>
      <AdminMessagesPageContent />
    </Suspense>
  );
}

async function AdminMessagesPageContent() {
  if (getAuthConfigurationError()) redirect("/admin/login");
  if (!(await getVerifiedAdminSession())) redirect("/admin/login");

  const snapshot = await loadAdminChatSnapshot();
  return <AdminChatInbox initialSnapshot={snapshot} />;
}
