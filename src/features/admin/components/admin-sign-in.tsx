"use client";

import { useState } from "react";
import { createAuthClient } from "better-auth/react";

const authClient = createAuthClient();

export function AdminSignIn() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function signInWithGoogle() {
    setError("");
    setPending(true);
    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/admin/login",
    });

    if (result.error) {
      setError(result.error.message ?? "Google sign-in failed. Please try again.");
      setPending(false);
    }
  }

  return (
    <div className="space-y-5">
      {error && (
        <p
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          role="alert"
        >
          {error}
        </p>
      )}
      <button
        className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-[#082443] px-5 text-sm font-semibold text-white transition hover:bg-cyan-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 disabled:cursor-wait disabled:opacity-60"
        disabled={pending}
        onClick={signInWithGoogle}
        type="button"
      >
        <GoogleIcon />
        {pending ? "Connecting to Google…" : "Continue with Google"}
      </button>
      <p className="text-center text-xs leading-5 text-slate-500">
        Admin access is restricted to approved email addresses and requires a
        one-time code sent by email.
      </p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 48 48">
      <path
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.7c3.9-3.6 6-8.8 6-14.9Z"
        fill="#4285F4"
      />
      <path
        d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.7-5c-1.8 1.2-4 1.9-6.8 1.9-5.2 0-9.6-3.5-11.2-8.2H5.9v5.2A20 20 0 0 0 24 44Z"
        fill="#34A853"
      />
      <path
        d="M12.8 27.9a12 12 0 0 1 0-7.8v-5.2H5.9a20 20 0 0 0 0 18.2l6.9-5.2Z"
        fill="#FBBC05"
      />
      <path
        d="M24 12c3 0 5.7 1 7.8 3.1l5.9-5.9A19.7 19.7 0 0 0 24 4 20 20 0 0 0 5.9 14.9l6.9 5.2C14.4 15.5 18.8 12 24 12Z"
        fill="#EA4335"
      />
    </svg>
  );
}
