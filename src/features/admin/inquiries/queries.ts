import "server-only";

import { getPrisma } from "@/lib/prisma";
import type { ContactInquiryView } from "@/features/admin/inquiries/types";

export async function loadContactInquiries(): Promise<ContactInquiryView[]> {
  const inquiries = await getPrisma().contactInquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      customerNumber: true,
      name: true,
      contactEmail: true,
      address: true,
      projectDescription: true,
      status: true,
      createdAt: true,
    },
  });

  return inquiries.map((inquiry) => ({
    ...inquiry,
    createdAt: inquiry.createdAt.toISOString(),
  }));
}
