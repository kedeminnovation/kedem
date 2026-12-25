import { Suspense } from "react";
import { connection } from "next/server";
import {
  MarketingAboutPage,
  MarketingApproachPage,
  MarketingBlogsPage,
  MarketingContactPage,
  MarketingPrivacyPage,
  MarketingServicesPage,
} from "./marketing-home";
import { readSiteContent } from "../lib/site-content-store";
import { PublicChatWidget } from "@/features/chat/components/public-chat-widget";

type MarketingPageName =
  | "about"
  | "approach"
  | "blogs"
  | "contact"
  | "privacy"
  | "services";

const pageComponents = {
  about: MarketingAboutPage,
  approach: MarketingApproachPage,
  blogs: MarketingBlogsPage,
  contact: MarketingContactPage,
  privacy: MarketingPrivacyPage,
  services: MarketingServicesPage,
};

function MarketingContentPage({ page }: { page: MarketingPageName }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <PageContent page={page} />
    </Suspense>
  );
}

async function PageContent({ page }: { page: MarketingPageName }) {
  if (process.env.DATABASE_URL) await connection();
  const content = await readSiteContent();
  const Page = pageComponents[page];
  return (
    <>
      <Page content={content} />
      <PublicChatWidget />
    </>
  );
}

function PageLoading() {
  return (
    <main
      aria-label="Loading Kedem Innovation page"
      className="min-h-screen animate-pulse bg-[#050b18]"
    >
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="h-10 w-40 rounded bg-white/10" />
        <div className="mt-28 h-4 w-44 rounded bg-cyan-200/20" />
        <div className="mt-7 h-14 max-w-2xl rounded bg-white/10" />
        <div className="mt-4 h-14 max-w-xl rounded bg-white/10" />
      </div>
    </main>
  );
}

export { MarketingContentPage };
