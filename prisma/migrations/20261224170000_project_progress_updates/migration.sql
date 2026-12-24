ALTER TABLE "Project"
ADD COLUMN "progressPercent" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "ProjectProgressUpdate" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "percentage" INTEGER NOT NULL,
    "note" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProjectProgressUpdate_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ProjectProgressUpdate_projectId_createdAt_idx"
ON "ProjectProgressUpdate"("projectId", "createdAt");

ALTER TABLE "ProjectProgressUpdate"
ADD CONSTRAINT "ProjectProgressUpdate_projectId_fkey"
FOREIGN KEY ("projectId") REFERENCES "Project"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
