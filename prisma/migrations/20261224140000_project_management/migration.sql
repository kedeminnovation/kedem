CREATE TYPE "ProjectStatus" AS ENUM (
    'REQUESTED',
    'CONFIRMED',
    'IN_PROGRESS',
    'ON_HOLD',
    'COMPLETED',
    'CANCELLED'
);

CREATE TYPE "ProjectTaskArea" AS ENUM (
    'DESIGN',
    'FRONTEND',
    'BACKEND',
    'QA',
    'OTHER'
);

CREATE TYPE "ProjectTaskStatus" AS ENUM (
    'TODO',
    'IN_PROGRESS',
    'COMPLETED'
);

CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "clientName" TEXT NOT NULL,
    "clientEmail" TEXT,
    "description" TEXT NOT NULL,
    "status" "ProjectStatus" NOT NULL DEFAULT 'REQUESTED',
    "assignedTo" TEXT,
    "startDate" TIMESTAMP(3),
    "targetDate" TIMESTAMP(3),
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ProjectTask" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "area" "ProjectTaskArea" NOT NULL DEFAULT 'OTHER',
    "description" TEXT NOT NULL DEFAULT '',
    "status" "ProjectTaskStatus" NOT NULL DEFAULT 'TODO',
    "assignedTo" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ProjectTask_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Project_sortOrder_createdAt_idx" ON "Project"("sortOrder", "createdAt");
CREATE INDEX "Project_status_updatedAt_idx" ON "Project"("status", "updatedAt");
CREATE INDEX "ProjectTask_projectId_sortOrder_createdAt_idx" ON "ProjectTask"("projectId", "sortOrder", "createdAt");
CREATE INDEX "ProjectTask_status_idx" ON "ProjectTask"("status");

ALTER TABLE "ProjectTask"
ADD CONSTRAINT "ProjectTask_projectId_fkey"
FOREIGN KEY ("projectId") REFERENCES "Project"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
