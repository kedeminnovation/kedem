export type FinanceEntryTypeValue = "INCOME" | "EXPENSE";

export type FinanceEntrySummary = {
  id: string;
  type: FinanceEntryTypeValue;
  amount: number;
  category: string;
  counterparty: string;
  description: string;
  entryDate: string;
};

export type FinanceCategoryTotal = {
  type: FinanceEntryTypeValue;
  category: string;
  amount: number;
};

export type FinanceTotals = {
  income: number;
  expense: number;
};

export function formatNpr(amount: number) {
  return new Intl.NumberFormat("en-NP", {
    style: "currency",
    currency: "NPR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
