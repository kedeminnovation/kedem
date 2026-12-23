"use server";

import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { getAuthConfigurationError } from "@/lib/auth-config";
import { getCurrentAdminSession, getVerifiedAdminSession } from "@/lib/admin-session";
import { EmailDeliveryError, sendAdminOtpEmail } from "@/lib/mailer";
import { getPrisma } from "@/lib/prisma";
import { siteContentSchema } from "@/features/marketing/lib/site-content";
import { SITE_CONTENT_CACHE_TAG } from "@/features/marketing/lib/site-content-store";
import type { AdminActionState } from "@/features/admin/lib/action-state";

function hashOtp(sessionId: string, code: string) {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET is required to hash sign-in codes.");
  return createHmac("sha256", secret)
    .update(`${sessionId}:${code}`)
    .digest("hex");
}

export async function requestAdminOtp(
  _previousState: AdminActionState,
  _formData: FormData,
): Promise<AdminActionState> {
  void _previousState;
  void _formData;

  const configurationError = getAuthConfigurationError();
  if (configurationError) return { error: configurationError };

  const session = await getCurrentAdminSession();
  if (!session) return { error: "Sign in with an authorized admin Google account first." };
  if (session.session.twoFactorVerified) {
    return { success: "Your session is already verified." };
  }

  const prisma = getPrisma();
  const existingChallenge = await prisma.adminOtpChallenge.findUnique({
    where: { sessionId: session.session.id },
  });
  const now = new Date();
  if (
    existingChallenge &&
    now.getTime() - existingChallenge.sentAt.getTime() < 60_000
  ) {
    return { error: "Wait one minute before requesting another sign-in code." };
  }

  const code = randomInt(100_000, 1_000_000).toString();
  await prisma.adminOtpChallenge.upsert({
    where: { sessionId: session.session.id },
    create: {
      sessionId: session.session.id,
      codeHash: hashOtp(session.session.id, code),
      expiresAt: new Date(now.getTime() + 10 * 60_000),
      sentAt: now,
      attempts: 0,
    },
    update: {
      codeHash: hashOtp(session.session.id, code),
      expiresAt: new Date(now.getTime() + 10 * 60_000),
      sentAt: now,
      attempts: 0,
    },
  });

  try {
    await sendAdminOtpEmail(session.user.email, code);
  } catch (error) {
    if (!(error instanceof EmailDeliveryError)) throw error;
    await prisma.adminOtpChallenge.deleteMany({
      where: { sessionId: session.session.id },
    });
    console.error("Could not deliver the admin sign-in email; check SMTP configuration.");
    return { error: "We could not deliver your code. Check the email service settings and try again." };
  }

  return { success: `A sign-in code was sent to ${session.user.email}.` };
}

export async function verifyAdminOtp(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const configurationError = getAuthConfigurationError();
  if (configurationError) return { error: configurationError };

  const session = await getCurrentAdminSession();
  if (!session) return { error: "Sign in with an authorized admin Google account first." };
  if (session.session.twoFactorVerified) {
    return { success: "Your session is already verified." };
  }

  const code = String(formData.get("code") ?? "").trim();
  if (!/^\d{6}$/.test(code)) {
    return { error: "Enter the six-digit code from your email." };
  }

  const prisma = getPrisma();
  const now = new Date();
  const claim = await prisma.adminOtpChallenge.updateMany({
    where: {
      sessionId: session.session.id,
      expiresAt: { gt: now },
      attempts: { lt: 5 },
    },
    data: { attempts: { increment: 1 } },
  });
  if (claim.count === 0) {
    await prisma.adminOtpChallenge.deleteMany({
      where: {
        sessionId: session.session.id,
        OR: [{ expiresAt: { lte: now } }, { attempts: { gte: 5 } }],
      },
    });
    return { error: "This code is missing, expired, or has too many attempts. Request a new one." };
  }

  const challenge = await prisma.adminOtpChallenge.findUnique({
    where: { sessionId: session.session.id },
  });
  if (!challenge) return { error: "This code is no longer available. Request a new one." };

  const expectedHash = Buffer.from(challenge.codeHash, "hex");
  const submittedHash = Buffer.from(hashOtp(session.session.id, code), "hex");
  if (
    expectedHash.length !== submittedHash.length ||
    !timingSafeEqual(expectedHash, submittedHash)
  ) {
    return { error: "That code is not valid. Check it and try again." };
  }

  await prisma.$transaction([
    prisma.session.update({
      where: { id: session.session.id },
      data: { twoFactorVerified: true },
    }),
    prisma.adminOtpChallenge.deleteMany({
      where: { sessionId: session.session.id },
    }),
  ]);
  revalidatePath("/admin");

  return { success: "Your sign-in is verified. You can now open the dashboard." };
}

export async function saveSiteContent(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await getVerifiedAdminSession();
  if (!admin) return { error: "Your verified admin session is required to edit website content." };

  const rawContent = String(formData.get("contentJson") ?? "");
  if (rawContent.length > 64_000) {
    return { error: "Content must be 64 KB or smaller." };
  }

  let contentValue: unknown;
  try {
    contentValue = JSON.parse(rawContent);
  } catch {
    return { error: "The content is not valid JSON. Correct the syntax and try again." };
  }

  const parsedContent = siteContentSchema.safeParse(contentValue);
  if (!parsedContent.success) {
    const errors = parsedContent.error.issues
      .slice(0, 5)
      .map((issue) => `${issue.path.join(".") || "content"}: ${issue.message}`);
    return { error: errors.join(" ") };
  }

  await getPrisma().siteContent.upsert({
    where: { key: "homepage" },
    create: {
      key: "homepage",
      content: parsedContent.data,
      updatedBy: admin.user.email,
    },
    update: {
      content: parsedContent.data,
      updatedBy: admin.user.email,
    },
  });

  updateTag(SITE_CONTENT_CACHE_TAG);
  revalidatePath("/");
  revalidatePath("/admin/content");
  return { success: "Homepage content saved and published." };
}
