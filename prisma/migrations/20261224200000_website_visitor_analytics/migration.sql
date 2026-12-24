CREATE TABLE "WebsiteVisitSession" (
    "id" TEXT NOT NULL,
    "ipAddress" VARCHAR(45) NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebsiteVisitSession_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "WebsiteAnalyticsState" (
    "id" TEXT NOT NULL,
    "lastCleanupAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebsiteAnalyticsState_pkey" PRIMARY KEY ("id")
);

INSERT INTO "WebsiteAnalyticsState" ("id", "lastCleanupAt", "updatedAt")
VALUES ('visitor-session-retention', TIMESTAMP '1970-01-01 00:00:00', CURRENT_TIMESTAMP);

CREATE INDEX "WebsiteVisitSession_ipAddress_startedAt_idx" ON "WebsiteVisitSession"("ipAddress", "startedAt");
CREATE INDEX "WebsiteVisitSession_ipAddress_lastSeenAt_idx" ON "WebsiteVisitSession"("ipAddress", "lastSeenAt");
CREATE INDEX "WebsiteVisitSession_startedAt_idx" ON "WebsiteVisitSession"("startedAt");
