"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  requestAdminOtp,
  verifyAdminOtp,
} from "@/features/admin/actions";
import type { AdminActionState } from "@/features/admin/lib/action-state";

const initialState: AdminActionState = {};

export function AdminOtpVerification({ email }: { email: string }) {
  const [requestState, requestAction, requestPending] = useActionState(
    requestAdminOtp,
    initialState,
  );
  const [verifyState, verifyAction, verifyPending] = useActionState(
    verifyAdminOtp,
    initialState,
  );

  return (
    <div className="space-y-5">
      <p className="text-sm leading-6 text-slate-600">
        Google sign-in succeeded for{" "}
        <strong className="font-semibold text-slate-900">{email}</strong>. To
        finish signing in, request a one-time code and enter it below.
      </p>

      <form action={requestAction}>
        <button
          className="min-h-11 w-full rounded-xl border border-cyan-800 px-4 text-sm font-semibold text-cyan-900 transition hover:bg-cyan-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 disabled:cursor-wait disabled:opacity-60"
          disabled={requestPending}
          type="submit"
        >
          {requestPending ? "Sending code…" : "Email me a sign-in code"}
        </button>
      </form>

      {requestState.error && (
        <p className="text-sm text-red-700" role="alert">
          {requestState.error}
        </p>
      )}
      {requestState.success && (
        <p className="text-sm text-emerald-800" role="status">
          {requestState.success}
        </p>
      )}

      <form action={verifyAction} className="space-y-3">
        <label className="block text-sm font-medium text-slate-800" htmlFor="otp-code">
          Six-digit email code
        </label>
        <input
          autoComplete="one-time-code"
          className="min-h-12 w-full rounded-xl border border-slate-300 px-4 text-center font-mono text-lg tracking-[0.3em] outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/15"
          id="otp-code"
          inputMode="numeric"
          maxLength={6}
          name="code"
          pattern="[0-9]{6}"
          placeholder="000000"
          required
        />
        {verifyState.error && (
          <p className="text-sm text-red-700" role="alert">
            {verifyState.error}
          </p>
        )}
        {verifyState.success ? (
          <Link
            className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[#082443] px-5 text-sm font-semibold text-white hover:bg-cyan-900"
            href="/admin"
          >
            Open dashboard
          </Link>
        ) : (
          <button
            className="min-h-12 w-full rounded-xl bg-[#082443] px-5 text-sm font-semibold text-white transition hover:bg-cyan-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 disabled:cursor-wait disabled:opacity-60"
            disabled={verifyPending}
            type="submit"
          >
            {verifyPending ? "Verifying…" : "Verify and continue"}
          </button>
        )}
      </form>
    </div>
  );
}
