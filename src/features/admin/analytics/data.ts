import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import type {
  VisitorAnalyticsReport,
  VisitorAnalyticsSummary,
  VisitorIpSummary,
} from "@/features/admin/analytics/types";

const RETENTION_STATE_ID = "visitor-session-retention";
const CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;
const SESSION_INACTIVITY_MS = 30 * 60 * 1000;
const MAX_VISITOR_ROWS = 100;

type SummaryRow = {
  totalVisits: number;
  uniqueIpCount: number;
  visitsThisMonth: number;
};

type MonthlyVisitorRow = {
  ipAddress: string;
  month: string;
  visits: number;
  totalVisits: number;
  lastSeenAt: Date;
};

export function getVisitorRetentionCutoff(now = new Date()) {
  const cutoff = new Date(now);
  cutoff.setUTCFullYear(cutoff.getUTCFullYear() - 1);
  return cutoff;
}

function getKathmanduMonthStart(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    calendar: "gregory",
    month: "2-digit",
    timeZone: "Asia/Kathmandu",
    year: "numeric",
  }).formatToParts(now);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  if (!year || !month) {
    throw new Error("Could not determine the current Nepal calendar month.");
  }
  return new Date(`${year}-${month}-01T00:00:00+05:45`);
}

async function cleanupExpiredVisitorSessions(
  transaction: Prisma.TransactionClient,
  now: Date,
) {
  const state = await transaction.websiteAnalyticsState.findUnique({
    where: { id: RETENTION_STATE_ID },
  });
  if (!state) throw new Error("Visitor analytics retention state is missing.");
  if (now.getTime() - state.lastCleanupAt.getTime() < CLEANUP_INTERVAL_MS) return;

  const claim = await transaction.websiteAnalyticsState.updateMany({
    where: {
      id: RETENTION_STATE_ID,
      lastCleanupAt: { lt: new Date(now.getTime() - CLEANUP_INTERVAL_MS) },
    },
    data: { lastCleanupAt: now },
  });
  if (claim.count === 0) return;

  await transaction.websiteVisitSession.deleteMany({
    where: { startedAt: { lt: getVisitorRetentionCutoff(now) } },
  });
}

export async function recordVisitorSession(ipAddress: string) {
  const prisma = getPrisma();
  const now = new Date();

  await prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`
      SELECT pg_advisory_xact_lock(hashtext(${ipAddress})::bigint) IS NOT NULL AS "acquired"
    `;
    const activeSession = await transaction.websiteVisitSession.findFirst({
      where: {
        ipAddress,
        lastSeenAt: { gte: new Date(now.getTime() - SESSION_INACTIVITY_MS) },
      },
      orderBy: { lastSeenAt: "desc" },
      select: { id: true },
    });
    if (activeSession) {
      await transaction.websiteVisitSession.update({
        where: { id: activeSession.id },
        data: { lastSeenAt: now },
      });
    } else {
      await transaction.websiteVisitSession.create({
        data: { ipAddress, startedAt: now, lastSeenAt: now },
      });
    }
    await cleanupExpiredVisitorSessions(transaction, now);
  });
}

export async function purgeExpiredVisitorSessions(now = new Date()) {
  const prisma = getPrisma();
  await prisma.$transaction((transaction) =>
    cleanupExpiredVisitorSessions(transaction, now),
  );
}

export async function getVisitorAnalyticsSummary(
  now = new Date(),
): Promise<VisitorAnalyticsSummary> {
  const monthStart = getKathmanduMonthStart(now);
  const retentionCutoff = getVisitorRetentionCutoff(now);
  const [summary] = await getPrisma().$queryRaw<SummaryRow[]>`
    SELECT
      COUNT(*)::int AS "totalVisits",
      COUNT(DISTINCT "ipAddress")::int AS "uniqueIpCount",
      COUNT(*) FILTER (WHERE "startedAt" >= ${monthStart})::int AS "visitsThisMonth"
    FROM "WebsiteVisitSession"
    WHERE "startedAt" >= ${retentionCutoff}
  `;
  if (!summary) throw new Error("Could not load visitor analytics summary.");
  return summary;
}

export async function getVisitorAnalyticsReport(
  now = new Date(),
): Promise<VisitorAnalyticsReport> {
  const retentionCutoff = getVisitorRetentionCutoff(now);
  const [summary, monthlyRows] = await Promise.all([
    getVisitorAnalyticsSummary(now),
    getPrisma().$queryRaw<MonthlyVisitorRow[]>`
      WITH top_visitors AS (
        SELECT
          "ipAddress",
          COUNT(*)::int AS "totalVisits",
          MAX("lastSeenAt") AS "lastSeenAt"
        FROM "WebsiteVisitSession"
        WHERE "startedAt" >= ${retentionCutoff}
        GROUP BY "ipAddress"
        ORDER BY COUNT(*) DESC, MAX("lastSeenAt") DESC, "ipAddress" ASC
        LIMIT ${MAX_VISITOR_ROWS}
      ),
      monthly_visits AS (
        SELECT
          "ipAddress",
          to_char(
            date_trunc('month', "startedAt" + INTERVAL '5 hours 45 minutes'),
            'YYYY-MM'
          ) AS "month",
          COUNT(*)::int AS "visits"
        FROM "WebsiteVisitSession"
        WHERE "startedAt" >= ${retentionCutoff}
        GROUP BY "ipAddress", date_trunc('month', "startedAt" + INTERVAL '5 hours 45 minutes')
      )
      SELECT
        monthly_visits."ipAddress",
        monthly_visits."month",
        monthly_visits."visits",
        top_visitors."totalVisits",
        top_visitors."lastSeenAt"
      FROM monthly_visits
      INNER JOIN top_visitors USING ("ipAddress")
      ORDER BY top_visitors."totalVisits" DESC, monthly_visits."month" DESC
    `,
  ]);

  const visitorsByIp = new Map<string, VisitorIpSummary>();
  for (const row of monthlyRows) {
    let visitor = visitorsByIp.get(row.ipAddress);
    if (!visitor) {
      visitor = {
        ipAddress: row.ipAddress,
        totalVisits: row.totalVisits,
        lastSeenAt: row.lastSeenAt.toISOString(),
        months: [],
      };
      visitorsByIp.set(row.ipAddress, visitor);
    }
    visitor.months.push({ month: row.month, visits: row.visits });
  }

  return { ...summary, visitors: [...visitorsByIp.values()] };
}
