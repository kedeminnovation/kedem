const requiredEnvironment = [
  "DATABASE_URL",
  "BETTER_AUTH_URL",
  "BETTER_AUTH_SECRET",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "ADMIN_EMAILS",
  "SMTP_HOST",
  "SMTP_PORT",
  "SMTP_USER",
  "SMTP_PASSWORD",
  "SMTP_FROM",
] as const;

function getConfiguredAdminEmail() {
  const emails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  return emails.length === 1 ? emails[0] : null;
}

export function getAuthConfigurationError() {
  const missing = requiredEnvironment.filter((name) => {
    const value = process.env[name]?.trim();
    return !value || value.includes("replace-with-") || value.includes("USER:PASSWORD");
  });

  if (missing.length > 0) {
    return `Authentication is not configured. Set: ${missing.join(", ")}.`;
  }

  if (!getConfiguredAdminEmail()) {
    return "ADMIN_EMAILS must contain exactly one email address.";
  }

  if ((process.env.BETTER_AUTH_SECRET?.length ?? 0) < 32) {
    return "BETTER_AUTH_SECRET must contain at least 32 characters.";
  }

  const smtpPort = Number(process.env.SMTP_PORT);
  if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
    return "SMTP_PORT must be a valid TCP port.";
  }

  return null;
}

export function isAdminEmail(email: string) {
  return getConfiguredAdminEmail() === email.trim().toLowerCase();
}
