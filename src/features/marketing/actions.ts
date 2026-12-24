"use server";

import { z } from "zod";
import {
  ContactEmailDeliveryError,
  EmailConfigurationError,
  getAdminEmailRecipients,
  sendContactInquiryEmail,
} from "@/lib/mailer";
import { readSiteContent } from "@/features/marketing/lib/site-content-store";

export type ContactFormState = {
  error?: string;
  success?: string;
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

  const content = await readSiteContent();
  const recipient = content.contact.email || getAdminEmailRecipients()[0];
  if (!recipient) {
    console.error("Contact inquiry could not be sent because no recipient email is configured.");
    return { error: "The contact form is temporarily unavailable. Please try again later." };
  }

  try {
    await sendContactInquiryEmail(recipient, inquiry.data);
  } catch (error) {
    if (error instanceof EmailConfigurationError) {
      console.error("Contact inquiry could not be sent because SMTP settings are incomplete.");
      return { error: "The contact form is temporarily unavailable. Please try again later." };
    }
    if (error instanceof ContactEmailDeliveryError) {
      console.error("Contact inquiry email delivery failed; check the SMTP service.");
      return { error: "We couldn't send your request. Please try again in a moment." };
    }
    throw error;
  }

  return { success: "Thanks for reaching out. Your project inquiry has been sent." };
}
