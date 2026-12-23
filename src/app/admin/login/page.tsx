import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminOtpVerification } from "@/features/admin/components/admin-otp-verification";
import { AdminSignIn } from "@/features/admin/components/admin-sign-in";
import { UnauthorizedAdminRedirect } from "@/features/admin/components/unauthorized-admin-redirect";
import { getAuthConfigurationError, isAdminEmail } from "@/lib/auth-config";
import { getSessionWithIpBinding } from "@/lib/admin-session";

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<LoginFrame><p className="text-sm text-slate-500">Loading sign-in…</p></LoginFrame>}>
      <AdminLoginContent />
    </Suspense>
  );
}

async function AdminLoginContent() {
  const configurationError = getAuthConfigurationError();

  if (configurationError) {
    return (
      <LoginFrame>
        <div
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"
          role="alert"
        >
          {configurationError} Copy <code>.env.example</code> to{" "}
          <code>.env</code>, configure the PostgreSQL, Google OAuth, allowlisted
          admin email, and SMTP settings, then restart the app.
        </div>
      </LoginFrame>
    );
  }

  const session = await getSessionWithIpBinding();
  if (session && isAdminEmail(session.user.email)) {
    if (session.session.twoFactorVerified) redirect("/admin");
    return (
      <LoginFrame>
        <AdminOtpVerification email={session.user.email} />
      </LoginFrame>
    );
  }

  if (session) {
    return (
      <LoginFrame>
        <UnauthorizedAdminRedirect />
      </LoginFrame>
    );
  }

  return (
    <LoginFrame>
      <AdminSignIn />
    </LoginFrame>
  );
}

function LoginFrame({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f4f7fb] px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_20px_70px_rgba(15,35,65,0.1)] sm:p-9">
        <Link
          className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-800"
          href="/"
        >
          Kedem Innovation
        </Link>
        <h1 className="mt-5 text-3xl font-semibold tracking-[-0.045em] text-slate-950">
          Admin sign in
        </h1>
        <p className="mb-7 mt-2 text-sm leading-6 text-slate-500">
          Secure access to the website content dashboard.
        </p>
        {children}
      </div>
    </main>
  );
}
