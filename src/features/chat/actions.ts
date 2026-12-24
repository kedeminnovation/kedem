"use server";

import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getVerifiedAdminSession } from "@/lib/admin-session";
import {
  ChatNotificationDeliveryError,
  EmailConfigurationError,
  sendNewChatNotificationEmail,
} from "@/lib/mailer";
import { getPrisma } from "@/lib/prisma";
import { consumeChatRateLimit } from "./rate-limit";
import { loadAdminChatSnapshot, loadVisitorChatSnapshot } from "./queries";
import type { AdminChatSnapshot, ChatActionResult, VisitorChatSnapshot } from "./types";

const visitorCookieName = "kedem_chat_visitor";
const visitorTokenPattern = /^[A-Za-z0-9_-]{43}$/;
const startChatSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(120, "Name must be 120 characters or fewer."),
  email: z.string().trim().email("Enter a valid email address.").max(254),
  message: z.string().trim().min(1, "Write a message to start the chat.").max(2000),
});
const projectInquirySchema = z.object({
  customerNumber: z.string().trim().min(1, "Enter your customer number.").max(80),
  fullName: z.string().trim().min(1, "Enter your name.").max(120),
  contactEmail: z
    .string()
    .trim()
    .max(254)
    .refine(
      (value) => value === "" || z.email().safeParse(value).success,
      "Enter a valid contact email address.",
    ),
  address: z.string().trim().min(1, "Enter your address.").max(500),
  projectDescription: z
    .string()
    .trim()
    .min(1, "Describe what you would like to build.")
    .max(3000),
});
const messageSchema = z.string().trim().min(1, "Write a message.").max(2000);

function getString(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function hashVisitorToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function isVisitorToken(token: string | undefined): token is string {
  return Boolean(token && visitorTokenPattern.test(token));
}

async function createVisitorConversation(input: {
  name: string;
  email: string | null;
  message: string;
}): Promise<ChatActionResult> {
  const cookieStore = await cookies();
  const existingToken = cookieStore.get(visitorCookieName)?.value;
  if (isVisitorToken(existingToken)) {
    const existing = await getPrisma().chatConversation.findUnique({
      where: { visitorTokenHash: hashVisitorToken(existingToken) },
      select: { id: true },
    });
    if (existing) return { ok: true };
  }

  if (!(await consumeChatRateLimit("start", 4, 60 * 60_000))) {
    return { ok: false, error: "Chat is temporarily unavailable from this network. Please try again later." };
  }

  const visitorToken = randomBytes(32).toString("base64url");
  const visitorTokenHash = hashVisitorToken(visitorToken);
  await getPrisma().chatConversation.create({
    data: {
      name: input.name,
      email: input.email,
      visitorTokenHash,
      messages: {
        create: {
          sender: "VISITOR",
          body: input.message,
        },
      },
    },
  });

  cookieStore.set(visitorCookieName, visitorToken, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  let notificationWarning = false;
  try {
    await sendNewChatNotificationEmail({
      name: input.name,
      email: input.email,
      message: input.message,
    });
  } catch (error) {
    if (!(error instanceof EmailConfigurationError) && !(error instanceof ChatNotificationDeliveryError)) {
      throw error;
    }
    console.error("New guest chat was saved, but its admin notification email could not be delivered.");
    notificationWarning = true;
  }

  return { ok: true, notificationWarning };
}

export async function startVisitorChat(formData: FormData): Promise<ChatActionResult> {
  const parsed = startChatSchema.safeParse({
    name: getString(formData, "name"),
    email: getString(formData, "email"),
    message: getString(formData, "message"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check your details and try again.",
    };
  }

  return createVisitorConversation(parsed.data);
}

export async function startProjectInquiryChat(
  formData: FormData,
): Promise<ChatActionResult> {
  const parsed = projectInquirySchema.safeParse({
    customerNumber: getString(formData, "customerNumber"),
    fullName: getString(formData, "fullName"),
    contactEmail: getString(formData, "contactEmail"),
    address: getString(formData, "address"),
    projectDescription: getString(formData, "projectDescription"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check your details and try again.",
    };
  }

  const inquiry = parsed.data;
  return createVisitorConversation({
    name: inquiry.fullName,
    email: inquiry.contactEmail || null,
    message: [
      "Project inquiry",
      `Customer number: ${inquiry.customerNumber}`,
      `Full name: ${inquiry.fullName}`,
      `Contact email: ${inquiry.contactEmail || "Not provided"}`,
      `Address: ${inquiry.address}`,
      "",
      "What would you like to build?",
      inquiry.projectDescription,
    ].join("\n"),
  });
}

export async function readVisitorChat(): Promise<VisitorChatSnapshot | null> {
  const token = (await cookies()).get(visitorCookieName)?.value;
  if (!isVisitorToken(token)) return null;
  return loadVisitorChatSnapshot(hashVisitorToken(token));
}

export async function sendVisitorChatMessage(
  rawMessage: string,
): Promise<ChatActionResult> {
  const parsed = messageSchema.safeParse(rawMessage);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check your message and try again.",
    };
  }

  const token = (await cookies()).get(visitorCookieName)?.value;
  if (!isVisitorToken(token)) {
    return { ok: false, error: "Your chat session is unavailable. Start a new chat to continue." };
  }

  if (!(await consumeChatRateLimit("message", 30, 10 * 60_000))) {
    return { ok: false, error: "You are sending messages too quickly. Please wait a moment." };
  }

  const visitorTokenHash = hashVisitorToken(token);
  const prisma = getPrisma();
  const result = await prisma.$transaction(async (transaction) => {
    const updated = await transaction.chatConversation.updateMany({
      where: { visitorTokenHash },
      data: { updatedAt: new Date() },
    });
    if (updated.count === 0) return false;

    await transaction.chatMessage.create({
      data: {
        conversation: { connect: { visitorTokenHash } },
        sender: "VISITOR",
        body: parsed.data,
      },
    });
    return true;
  });

  if (!result) {
    return { ok: false, error: "Your chat session is no longer available. Start a new chat to continue." };
  }
  return { ok: true };
}

export async function readAdminChat(
  conversationId?: string,
): Promise<AdminChatSnapshot | null> {
  if (!(await getVerifiedAdminSession())) return null;
  return loadAdminChatSnapshot(conversationId);
}

export async function sendAdminChatMessage(
  conversationId: string,
  rawMessage: string,
): Promise<ChatActionResult> {
  if (!(await getVerifiedAdminSession())) {
    return { ok: false, error: "Your verified admin session is required to reply." };
  }

  const validConversationId = z.string().min(1).max(64).safeParse(conversationId);
  if (!validConversationId.success) {
    return { ok: false, error: "Select a valid conversation." };
  }
  const parsed = messageSchema.safeParse(rawMessage);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check your message and try again.",
    };
  }

  const prisma = getPrisma();
  const saved = await prisma.$transaction(async (transaction) => {
    const updated = await transaction.chatConversation.updateMany({
      where: { id: validConversationId.data },
      data: { updatedAt: new Date() },
    });
    if (updated.count === 0) return false;

    await transaction.chatMessage.create({
      data: {
        conversationId: validConversationId.data,
        sender: "ADMIN",
        body: parsed.data,
      },
    });
    return true;
  });

  return saved
    ? { ok: true }
    : { ok: false, error: "That conversation no longer exists." };
}

export async function deleteAdminChatConversation(
  conversationId: string,
): Promise<ChatActionResult> {
  if (!(await getVerifiedAdminSession())) {
    return { ok: false, error: "Your verified admin session is required to delete chats." };
  }

  const validConversationId = z.string().min(1).max(64).safeParse(conversationId);
  if (!validConversationId.success) {
    return { ok: false, error: "Select a valid conversation." };
  }

  const deleted = await getPrisma().chatConversation.deleteMany({
    where: { id: validConversationId.data },
  });
  if (deleted.count !== 1) {
    return { ok: false, error: "That conversation no longer exists." };
  }

  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  return { ok: true };
}
