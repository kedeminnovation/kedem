import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ContactInquiryInbox } from "@/features/admin/inquiries/contact-inquiry-inbox";
import { loadContactInquiries } from "@/features/admin/inquiries/queries";
import { getAuthConfigurationError } from "@/lib/auth-config";
import { getVerifiedAdminSession } from "@/lib/admin-session";

export default function AdminInquiriesPage() {
  return (
    <Suspense fallback={<div aria-label="Loading inquiries" className="min-h-screen animate-pulse bg-[#f4f7fb]" />}>
      <AdminInquiriesPageContent />
    </Suspense>
  );
}

async function AdminInquiriesPageContent() {
  if (getAuthConfigurationError()) redirect("/admin/login");
  if (!(await getVerifiedAdminSession())) redirect("/admin/login");

  const inquiries = await loadContactInquiries();
  return <ContactInquiryInbox inquiries={inquiries} />;
}
