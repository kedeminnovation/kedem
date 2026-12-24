import "server-only";

import nodemailer from "nodemailer";

export class EmailDeliveryError extends Error {
  constructor() {
    super("The admin sign-in email could not be delivered.");
    this.name = "EmailDeliveryError";
  }
}

export class ContactEmailDeliveryError extends Error {
  constructor() {
    super("The contact form email could not be delivered.");
    this.name = "ContactEmailDeliveryError";
  }
}

export class ChatNotificationDeliveryError extends Error {
  constructor() {
    super("The new chat notification email could not be delivered.");
    this.name = "ChatNotificationDeliveryError";
  }
}

export class EmailConfigurationError extends Error {
  constructor() {
    super("SMTP settings are incomplete.");
    this.name = "EmailConfigurationError";
  }
}

function createMailer() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT);
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM;

  if (!host || !Number.isInteger(port) || !user || !password || !from) {
    throw new EmailConfigurationError();
  }

  return {
    from,
    transporter: nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass: password },
    }),
  };
}

export function getAdminEmailRecipients() {
  return [
    ...new Set(
      (process.env.ADMIN_EMAILS ?? "")
        .split(",")
        .map((email) => email.trim())
        .filter(Boolean),
    ),
  ];
}

export async function sendAdminOtpEmail(email: string, code: string) {
  const { from, transporter } = createMailer();

  try {
    await transporter.sendMail({
      from,
      to: email,
      subject: "Your Kedem Innovation admin sign-in code",
      text: `Your sign-in code is ${code}. It expires in 10 minutes. If you did not request it, you can ignore this email.`,
      html: `<p>Your Kedem Innovation admin sign-in code is:</p><p style="font-size:28px;font-weight:700;letter-spacing:8px">${code}</p><p>It expires in 10 minutes. If you did not request it, you can ignore this email.</p>`,
    });
  } catch {
    throw new EmailDeliveryError();
  }
}

export async function sendContactInquiryEmail(
  email: string,
  inquiry: {
    customerNumber: string;
    name: string;
    address: string;
    projectDescription: string;
    contact: string;
  },
) {
  const { from, transporter } = createMailer();

  try {
    await transporter.sendMail({
      from,
      to: email,
      subject: "New project inquiry from the Kedem website",
      text: [
        "A visitor submitted a project inquiry.",
        "",
        `Customer number: ${inquiry.customerNumber}`,
        `Name: ${inquiry.name}`,
        `Address: ${inquiry.address}`,
        ...(inquiry.contact ? [`Contact email: ${inquiry.contact}`] : []),
        "",
        "What they want to build:",
        inquiry.projectDescription,
      ].join("\n"),
    });
  } catch {
    throw new ContactEmailDeliveryError();
  }
}

export async function sendNewChatNotificationEmail(chat: {
  name: string;
  email: string | null;
  message: string;
}) {
  const recipients = getAdminEmailRecipients();
  if (recipients.length === 0) throw new EmailConfigurationError();

  const { from, transporter } = createMailer();
  const siteUrl = process.env.BETTER_AUTH_URL?.replace(/\/+$/, "");
  const inboxUrl = siteUrl
    ? `${siteUrl}/admin/messages`
    : "/admin/messages";
  try {
    await transporter.sendMail({
      from,
      to: recipients[0],
      ...(recipients.length > 1 ? { bcc: recipients.slice(1) } : {}),
      subject: "New guest chat on Kedem Innovation",
      text: [
        "A visitor started a new chat on the Kedem Innovation website.",
        "",
        `Name: ${chat.name}`,
        `Contact email: ${chat.email || "Not provided"}`,
        "",
        "First message:",
        chat.message,
        "",
        `Open the admin inbox to reply: ${inboxUrl}`,
      ].join("\n"),
    });
  } catch {
    throw new ChatNotificationDeliveryError();
  }
}
