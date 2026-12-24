CREATE TYPE "FinanceEntryType" AS ENUM ('INCOME', 'EXPENSE');

CREATE TABLE "FinanceEntry" (
    "id" TEXT NOT NULL,
    "type" "FinanceEntryType" NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "category" VARCHAR(80) NOT NULL,
    "counterparty" VARCHAR(120) NOT NULL,
    "description" TEXT NOT NULL,
    "entryDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FinanceEntry_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "FinanceEntry_type_entryDate_idx" ON "FinanceEntry"("type", "entryDate");
CREATE INDEX "FinanceEntry_category_entryDate_idx" ON "FinanceEntry"("category", "entryDate");
