"use server";

import { z } from "zod";
import {
  ContactEmailDeliveryError,
  EmailConfigurationError,
  getAdminEmailRecipients,
  sendContactInquiryEmail,
} from "@/lib/mailer";
import { getPrisma } from "@/lib/prisma";
import { consumeIpRateLimit } from "@/lib/ip-rate-limit";
import { readSiteContent } from "@/features/marketing/lib/site-content-store";

export type ContactFormState = {
  error?: string;
  success?: string;
  warning?: string;
};

const inquirySchema = z.object({
  customerNumber: z.string().trim().min(1, "Enter your customer number.").max(80),
  name: z.string().trim().min(1, "Enter your name.").max(120),
  address: z.string().trim().min(1, "Enter your address.").max(500),
  projectDescription: z
    .string()
    .trim()
    .min(1, "Tell us what you want to build.")
    .max(3000),
  contact: z
    .string()
    .trim()
    .max(254)
    .refine(
      (value) => value === "" || z.email().safeParse(value).success,
      "Enter a valid email address.",
    ),
});

function getField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function submitContactInquiry(
  _previousState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  void _previousState;

  const inquiry = inquirySchema.safeParse({
    customerNumber: getField(formData, "customerNumber"),
    name: getField(formData, "name"),
    address: getField(formData, "address"),
    projectDescription: getField(formData, "projectDescription"),
    contact: getField(formData, "contact"),
  });

  if (!inquiry.success) {
    return { error: inquiry.error.issues[0]?.message ?? "Check your details and try again." };
  }

  if (!(await consumeIpRateLimit("contact-inquiry", 4, 60 * 60_000))) {
    return { error: "Too many inquiries were submitted from this network. Please try again later." };
  }

  await getPrisma().contactInquiry.create({
    data: {
      customerNumber: inquiry.data.customerNumber,
      name: inquiry.data.name,
      contactEmail: inquiry.data.contact || null,
      address: inquiry.data.address,
      projectDescription: inquiry.data.projectDescription,
    },
  });

  const content = await readSiteContent();
  const recipient = content.contact.email || getAdminEmailRecipients()[0];
  if (!recipient) {
    console.error("Contact inquiry was saved, but no email recipient is configured.");
    return {
      success: "Your inquiry has been received. Our team can see it in the admin inbox.",
      warning: "The email notification could not be sent, but your inquiry is safely saved.",
    };
  }

  try {
    await sendContactInquiryEmail(recipient, inquiry.data);
  } catch (error) {
    if (error instanceof EmailConfigurationError) {
      console.error("Contact inquiry was saved, but SMTP settings are incomplete.");
      return {
        success: "Your inquiry has been received. Our team can see it in the admin inbox.",
        warning: "The email notification could not be sent, but your inquiry is safely saved.",
      };
    }
    if (error instanceof ContactEmailDeliveryError) {
      console.error("Contact inquiry was saved, but its email notification could not be delivered.");
      return {
        success: "Your inquiry has been received. Our team can see it in the admin inbox.",
        warning: "The email notification could not be delivered, but your inquiry is safely saved.",
      };
    }
    throw error;
  }

  return { success: "Thanks for reaching out. Your inquiry has been saved for our team." };
}
