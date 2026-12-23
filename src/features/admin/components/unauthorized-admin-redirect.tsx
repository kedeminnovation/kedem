"use client";

import { useEffect } from "react";
import { createAuthClient } from "better-auth/react";
import { useRouter } from "next/navigation";

const authClient = createAuthClient();

export function UnauthorizedAdminRedirect() {
  const router = useRouter();

  useEffect(() => {
    async function signOutAndRedirect() {
      try {
        const result = await authClient.signOut();
        if (result.error) {
          console.error("Could not sign out the unauthorized account.", result.error);
        }
      } catch (error) {
        console.error("Could not sign out the unauthorized account.", error);
      } finally {
        router.replace("/");
      }
    }

    void signOutAndRedirect();
  }, [router]);

  return (
    <p className="text-sm text-slate-500" role="status">
      Redirecting to the home page…
    </p>
  );
}
