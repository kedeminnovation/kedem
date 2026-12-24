"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getVerifiedAdminSession } from "@/lib/admin-session";
import { getPrisma } from "@/lib/prisma";
import type { AdminActionState } from "@/features/admin/lib/action-state";

const dateField = z.string().refine(
  (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  },
  { message: "Enter a valid transaction date." },
);

const financeEntrySchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z
    .string()
    .trim()
    .regex(/^\d{1,12}(?:\.\d{1,2})?$/, "Enter an amount with up to two decimal places.")
    .refine((value) => Number(value) > 0, "Amount must be greater than zero."),
  entryDate: dateField,
  category: z.string().trim().min(1, "Enter a category.").max(80),
  counterparty: z.string().trim().min(1, "Enter who the money came from or went to.").max(120),
  description: z.string().trim().min(1, "Add a short description.").max(2000),
});

function field(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function validationError(error: z.ZodError) {
  return error.issues
    .slice(0, 4)
    .map((issue) => issue.message)
    .join(" ");
}

function entryData(formData: FormData) {
  return financeEntrySchema.safeParse({
    type: field(formData, "type"),
    amount: field(formData, "amount"),
    entryDate: field(formData, "entryDate"),
    category: field(formData, "category"),
    counterparty: field(formData, "counterparty"),
    description: field(formData, "description"),
  });
}

export async function saveFinanceEntry(
  entryId: string | null,
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  void _previousState;

  const admin = await getVerifiedAdminSession();
  if (!admin) return { error: "Your verified admin session is required to manage audit entries." };

  const parsed = entryData(formData);
  if (!parsed.success) return { error: validationError(parsed.error) };

  const data = {
    ...parsed.data,
    amount: parsed.data.amount,
    entryDate: new Date(`${parsed.data.entryDate}T00:00:00.000Z`),
  };
  const prisma = getPrisma();

  if (entryId) {
    const validEntryId = z.string().min(1).max(64).safeParse(entryId);
    if (!validEntryId.success) return { error: "This audit entry could not be found." };

    const updated = await prisma.financeEntry.updateMany({
      where: { id: validEntryId.data },
      data,
    });
    if (updated.count !== 1) return { error: "This audit entry no longer exists. Refresh and try again." };
  } else {
    await prisma.financeEntry.create({ data });
  }

  revalidatePath("/admin/audit");
  revalidatePath("/admin");
  return { success: entryId ? "Audit entry updated." : "Audit entry saved." };
}

export async function deleteFinanceEntry(
  entryId: string,
  _previousState: AdminActionState,
  _formData: FormData,
): Promise<AdminActionState> {
  void _previousState;
  void _formData;

  const admin = await getVerifiedAdminSession();
  if (!admin) return { error: "Your verified admin session is required to manage audit entries." };

  const validEntryId = z.string().min(1).max(64).safeParse(entryId);
  if (!validEntryId.success) return { error: "This audit entry could not be found." };

  const deleted = await getPrisma().financeEntry.deleteMany({
    where: { id: validEntryId.data },
  });
  if (deleted.count !== 1) return { error: "This audit entry no longer exists. Refresh and try again." };

  revalidatePath("/admin/audit");
  revalidatePath("/admin");
  return { success: "Audit entry deleted." };
}
