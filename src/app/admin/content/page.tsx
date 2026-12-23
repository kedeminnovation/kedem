import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteContentEditor } from "@/features/admin/components/site-content-editor";
import { readSiteContent } from "@/features/marketing/lib/site-content-store";
import { getAuthConfigurationError } from "@/lib/auth-config";
import { getVerifiedAdminSession } from "@/lib/admin-session";

export default function AdminContentPage() {
  return (
    <Suspense fallback={<div aria-label="Loading content editor" className="min-h-screen animate-pulse bg-[#f4f7fb]" />}>
      <AdminContentPageContent />
    </Suspense>
  );
}

async function AdminContentPageContent() {
  if (getAuthConfigurationError()) redirect("/admin/login");
  if (!(await getVerifiedAdminSession())) redirect("/admin/login");

  const content = await readSiteContent();

  return (
    <main className="min-h-screen bg-[#f4f7fb] px-5 py-8 text-slate-900 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <Link
          className="text-sm font-medium text-cyan-800 hover:text-cyan-950"
          href="/admin"
        >
          ← Dashboard
        </Link>
        <div className="mb-6 mt-6">
          <p className="text-sm font-medium text-cyan-800">
            Super Admin dashboard
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-slate-950 sm:text-4xl">
            Website content
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Update homepage copy and repeatable sections. Saving publishes the
            validated changes to the public site.
          </p>
        </div>
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(15,35,65,0.035)] sm:p-7">
          <SiteContentEditor content={content} />
        </section>
      </div>
    </main>
  );
}
