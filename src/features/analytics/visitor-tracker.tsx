"use client";

import { useEffect } from "react";

const VISIT_REFRESH_INTERVAL_MS = 15 * 60 * 1000;

let lastVisitRequestAt = 0;
let visitRequestPending = false;

export function VisitorTracker() {
  useEffect(() => {
    async function trackVisit() {
      if (
        visitRequestPending ||
        Date.now() - lastVisitRequestAt < VISIT_REFRESH_INTERVAL_MS ||
        document.visibilityState === "hidden" ||
        window.location.pathname === "/admin" ||
        window.location.pathname.startsWith("/admin/")
      ) {
        return;
      }

      visitRequestPending = true;
      lastVisitRequestAt = Date.now();
      try {
        const response = await fetch("/api/analytics/visit", {
          method: "POST",
          cache: "no-store",
          credentials: "same-origin",
        });
        if (!response.ok) {
          console.error("Visitor analytics request failed.", response.status);
        }
      } catch (error) {
        console.error("Visitor analytics request could not be sent.", error);
      } finally {
        visitRequestPending = false;
      }
    }

    void trackVisit();
    const interval = window.setInterval(() => void trackVisit(), VISIT_REFRESH_INTERVAL_MS);
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") void trackVisit();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return null;
}
