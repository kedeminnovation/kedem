ALTER TABLE "Project" ADD COLUMN "deletedAt" TIMESTAMP(3);

CREATE INDEX "Project_deletedAt_status_idx" ON "Project"("deletedAt", "status");
