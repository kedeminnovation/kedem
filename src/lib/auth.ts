import "server-only";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { getAuthConfigurationError } from "@/lib/auth-config";
import { getPrisma } from "@/lib/prisma";
import { ipAddressOptions } from "@/lib/request-ip";

function createAuth() {
  const configurationError = getAuthConfigurationError();
  if (configurationError) throw new Error(configurationError);

  const baseURL = process.env.BETTER_AUTH_URL;
  const secret = process.env.BETTER_AUTH_SECRET;
  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!baseURL || !secret || !googleClientId || !googleClientSecret) {
    throw new Error("Google authentication settings are incomplete.");
  }

  return betterAuth({
    appName: "Kedem Innovation",
    baseURL,
    secret,
    database: prismaAdapter(getPrisma(), { provider: "postgresql" }),
    advanced: {
      ipAddress: ipAddressOptions,
      skipTrailingSlashes: true,
    },
    socialProviders: {
      google: {
        clientId: googleClientId,
        clientSecret: googleClientSecret,
      },
    },
    session: {
      expiresIn: 60 * 60 * 8,
      updateAge: 60 * 60,
      additionalFields: {
        twoFactorVerified: {
          type: "boolean",
          required: true,
          defaultValue: false,
          input: false,
        },
      },
    },
    trustedOrigins: [baseURL],
  });
}

type AuthInstance = ReturnType<typeof createAuth>;
let authInstance: AuthInstance | undefined;

export function getAuth(): AuthInstance {
  if (!authInstance) authInstance = createAuth();
  return authInstance;
}
