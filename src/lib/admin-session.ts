import "server-only";

import { headers } from "next/headers";
import { isAdminEmail } from "@/lib/auth-config";
import { getAuth } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { getRequestIp } from "@/lib/request-ip";

export async function getSessionWithIpBinding() {
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  if (!session || !isAdminEmail(session.user.email)) return session;

  const currentIp = getRequestIp(new Headers(requestHeaders));
  const sessionIp = session.session.ipAddress;
  if (!currentIp || !sessionIp || currentIp !== sessionIp) {
    await getPrisma().session.deleteMany({
      where: { id: session.session.id },
    });
    return null;
  }

  return session;
}

export async function getCurrentAdminSession() {
  const session = await getSessionWithIpBinding();
  if (!session || !isAdminEmail(session.user.email)) return null;
  return session;
}

export async function getVerifiedAdminSession() {
  const session = await getCurrentAdminSession();
  if (!session?.session.twoFactorVerified) return null;
  return session;
}
