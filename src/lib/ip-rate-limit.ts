import "server-only";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { getPrisma } from "@/lib/prisma";
import { getRequestIp } from "@/lib/request-ip";

type RateLimitState = {
  windowStartedAt: Date;
  requestCount: number;
};

export async function consumeIpRateLimit(
  scope: string,
  limit: number,
  windowMs: number,
) {
  const ipAddress = getRequestIp(new Headers(await headers()));
  if (!ipAddress) return false;

  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET is required for public rate limiting.");

  const bucketKey = createHmac("sha256", secret)
    .update(`${scope}:${ipAddress}`)
    .digest("hex");
  const now = new Date();
  const prisma = getPrisma();

  return prisma.$transaction(async (transaction) => {
    await transaction.$executeRaw`
      INSERT INTO "ChatRateLimit" ("bucketKey", "windowStartedAt", "requestCount", "updatedAt")
      VALUES (${bucketKey}, ${now}, 0, ${now})
      ON CONFLICT ("bucketKey") DO NOTHING
    `;

    const [state] = await transaction.$queryRaw<RateLimitState[]>`
      SELECT "windowStartedAt", "requestCount"
      FROM "ChatRateLimit"
      WHERE "bucketKey" = ${bucketKey}
      FOR UPDATE
    `;
    if (!state) throw new Error("Could not load public rate-limit state.");

    const expired = now.getTime() - state.windowStartedAt.getTime() >= windowMs;
    if (!expired && state.requestCount >= limit) return false;

    await transaction.chatRateLimit.update({
      where: { bucketKey },
      data: expired
        ? { windowStartedAt: now, requestCount: 1 }
        : { requestCount: { increment: 1 } },
    });

    return true;
  });
}
