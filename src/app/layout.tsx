import type { Metadata } from "next";
import type { ReactNode } from "react";
import { VisitorTracker } from "@/features/analytics/visitor-tracker";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kedem Innovation | Digital experiences, thoughtfully built",
  description:
    "Kedem Innovation brings thoughtful design and dependable engineering together to help businesses build what comes next.",
  icons: {
    icon: "/images/favicon.ico",
    apple: "/images/apple-touch-icon.png",
  },
  manifest: "/images/site.webmanifest",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-white text-slate-950 antialiased">
        <VisitorTracker />
        {children}
      </body>
    </html>
  );
}
