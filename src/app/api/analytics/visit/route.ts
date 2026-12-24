import { isIP } from "node:net";
import { recordVisitorSession } from "@/features/admin/analytics/data";
import { consumeIpRateLimit } from "@/lib/ip-rate-limit";
import { getRequestIp } from "@/lib/request-ip";

function isSameOriginRequest(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    const originUrl = new URL(origin);
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0].trim();
    const host = forwardedHost || request.headers.get("host");
    const forwardedProtocol = request.headers.get("x-forwarded-proto")?.split(",")[0].trim();
    const protocol = forwardedProtocol
      ? `${forwardedProtocol.replace(/:$/, "")}:`
      : new URL(request.url).protocol;
    return host !== null &&
      host.length > 0 &&
      originUrl.host === host.toLowerCase() &&
      originUrl.protocol === protocol.toLowerCase();
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (
    process.env.NODE_ENV !== "production" ||
    (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production")
  ) {
    return new Response(null, { status: 204 });
  }

  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Same-origin requests only." }, { status: 403 });
  }

  const ipAddress = getRequestIp(request.headers);
  if (!ipAddress || isIP(ipAddress) === 0) {
    console.error("Visitor analytics could not determine a valid client IP.");
    return Response.json({ error: "A valid client IP was not available." }, { status: 422 });
  }
  if (!(await consumeIpRateLimit("visitor-analytics", 120, 60 * 60 * 1000))) {
    return Response.json({ error: "Visitor analytics rate limit reached." }, { status: 429 });
  }

  await recordVisitorSession(ipAddress);

  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "no-store" },
  });
}
