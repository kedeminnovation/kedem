import { Suspense } from "react";
import { connection } from "next/server";
import { MarketingHome } from "@/features/marketing/components/marketing-home";
import { PublicChatWidget } from "@/features/chat/components/public-chat-widget";
import { readSiteContent } from "@/features/marketing/lib/site-content-store";

export default function Home() {
  return (
    <Suspense fallback={<HomeLoading />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  if (process.env.DATABASE_URL) await connection();
  const content = await readSiteContent();
  return (
    <>
      <MarketingHome content={content} />
      <PublicChatWidget />
    </>
  );
}

function HomeLoading() {
  return (
    <main
      aria-label="Loading Kedem Innovation homepage"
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
