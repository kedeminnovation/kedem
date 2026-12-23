import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import {
  defaultSiteContent,
  siteContentSchema,
} from "@/features/marketing/lib/site-content";
import { getPrisma } from "@/lib/prisma";

export const SITE_CONTENT_CACHE_TAG = "homepage-site-content";

export async function readSiteContent() {
  if (!process.env.DATABASE_URL) return defaultSiteContent;

  return readCachedSiteContent();
}

async function readCachedSiteContent() {
  "use cache";
  cacheLife("hours");
  cacheTag(SITE_CONTENT_CACHE_TAG);

  const record = await getPrisma().siteContent.findUnique({
    where: { key: "homepage" },
  });
  if (!record) return defaultSiteContent;

  const parsedContent = siteContentSchema.safeParse(record.content);
  if (!parsedContent.success) {
    throw new Error("Saved homepage content is invalid; review it in the admin editor.");
  }

  return parsedContent.data;
}
