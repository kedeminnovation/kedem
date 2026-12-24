import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuditWorkspace } from "@/features/admin/audit/audit-workspace";
import type {
  FinanceCategoryTotal,
  FinanceEntrySummary,
  FinanceTotals,
} from "@/features/admin/audit/types";
import { getAuthConfigurationError } from "@/lib/auth-config";
import { getVerifiedAdminSession } from "@/lib/admin-session";
import { getPrisma } from "@/lib/prisma";

export default function AdminAuditPage() {
  return (
    <Suspense fallback={<div aria-label="Loading audit" className="min-h-screen animate-pulse bg-[#f4f7fb]" />}>
      <AdminAuditPageContent />
    </Suspense>
  );
}

async function AdminAuditPageContent() {
  if (getAuthConfigurationError()) redirect("/admin/login");
  if (!(await getVerifiedAdminSession())) redirect("/admin/login");

  const prisma = getPrisma();
  const [records, totalsByType, categories, totalEntryCount] = await Promise.all([
    prisma.financeEntry.findMany({
      select: {
        id: true,
        type: true,
        amount: true,
        category: true,
        counterparty: true,
        description: true,
        entryDate: true,
      },
      orderBy: [{ entryDate: "desc" }, { createdAt: "desc" }],
      take: 200,
    }),
    prisma.financeEntry.groupBy({
      by: ["type"],
      _sum: { amount: true },
    }),
    prisma.financeEntry.groupBy({
      by: ["type", "category"],
      _sum: { amount: true },
    }),
    prisma.financeEntry.count(),
  ]);

  const totals: FinanceTotals = { income: 0, expense: 0 };
  for (const record of totalsByType) {
    totals[record.type === "INCOME" ? "income" : "expense"] = Number(
      record._sum.amount ?? 0,
    );
  }

  const entrySummaries: FinanceEntrySummary[] = records.map((record) => ({
    ...record,
    amount: Number(record.amount),
    entryDate: record.entryDate.toISOString(),
  }));
  const categoryTotals: FinanceCategoryTotal[] = categories.map((category) => ({
    ...category,
    amount: Number(category._sum.amount ?? 0),
  }));

  return (
    <AuditWorkspace
      categories={categoryTotals}
      entries={entrySummaries}
      totalEntryCount={totalEntryCount}
      totals={totals}
    />
  );
}
