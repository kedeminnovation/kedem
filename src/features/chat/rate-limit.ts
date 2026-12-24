import { consumeIpRateLimit } from "@/lib/ip-rate-limit";

export async function consumeChatRateLimit(
  scope: "start" | "message",
  limit: number,
  windowMs: number,
) {
  return consumeIpRateLimit(`guest-chat:${scope}`, limit, windowMs);
}
