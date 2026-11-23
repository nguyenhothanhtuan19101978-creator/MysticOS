import { isIP } from "node:net";

/**
 * Production service bind addresses must be explicit loopback literals.
 * Hostnames other than localhost are rejected to avoid DNS-based rebinding
 * or accidental resolution to a LAN/public interface.
 */
export function assertLoopbackBindHost(hostname: string): string {
  const host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, "");
  const ipv4Loopback =
    isIP(host) === 4 && Number(host.split(".")[0]) === 127;
  const ipv6Loopback = isIP(host) === 6 && host === "::1";

  if (host !== "localhost" && !ipv4Loopback && !ipv6Loopback) {
    throw new Error(
      "Reality Proof Council bridge host must be localhost or an explicit loopback IP address",
    );
  }

  return host;
}
