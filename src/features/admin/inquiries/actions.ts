"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getVerifiedAdminSession } from "@/lib/admin-session";
import { getPrisma } from "@/lib/prisma";
import type { AdminActionState } from "@/features/admin/lib/action-state";

const inquiryStatusSchema = z.enum(["NEW", "CONTACTED", "CLOSED"]);

export async function updateContactInquiryStatus(
  inquiryId: string,
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await getVerifiedAdminSession();
  if (!admin) return { error: "Your verified admin session is required to manage inquiries." };
  if (!inquiryId || inquiryId.length > 64) return { error: "This inquiry could not be found." };

  const status = inquiryStatusSchema.safeParse(String(formData.get("status") ?? ""));
  if (!status.success) return { error: "Choose a valid inquiry status." };

  const updated = await getPrisma().contactInquiry.updateMany({
    where: { id: inquiryId },
    data: { status: status.data },
  });
  if (updated.count !== 1) return { error: "This inquiry no longer exists. Refresh and try again." };

  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
  return { success: "Inquiry status updated." };
}

export async function deleteContactInquiry(
  inquiryId: string,
  _previousState: AdminActionState,
  _formData: FormData,
): Promise<AdminActionState> {
  void _previousState;
  void _formData;

  const admin = await getVerifiedAdminSession();
  if (!admin) return { error: "Your verified admin session is required to manage inquiries." };

  const validInquiryId = z.string().min(1).max(64).safeParse(inquiryId);
  if (!validInquiryId.success) return { error: "This inquiry could not be found." };

  const deleted = await getPrisma().contactInquiry.deleteMany({
    where: { id: validInquiryId.data },
  });
  if (deleted.count !== 1) return { error: "This inquiry no longer exists. Refresh and try again." };

  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
  return { success: "Inquiry deleted." };
}
