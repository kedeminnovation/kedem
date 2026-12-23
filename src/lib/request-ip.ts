import { getIP } from "@better-auth/core/utils/ip";

const trustedProxies = (process.env.BETTER_AUTH_TRUSTED_PROXIES ?? "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

export const ipAddressOptions = {
  ipAddressHeaders: ["x-forwarded-for"],
  ipv6Subnet: 128,
  trustedProxies,
};

export function getRequestIp(headers: Headers) {
  return getIP(headers, { advanced: { ipAddress: ipAddressOptions } });
}
