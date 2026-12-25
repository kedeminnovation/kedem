import type { Metadata } from "next";
import { MarketingContentPage } from "@/features/marketing/components/marketing-content-page";

export const metadata: Metadata = {
  title: "Privacy Policy | Kedem Innovation",
  description:
    "Learn how Kedem Innovation collects, uses, retains, and protects personal information.",
};

export default function Privacy() {
  return <MarketingContentPage page="privacy" />;
}
