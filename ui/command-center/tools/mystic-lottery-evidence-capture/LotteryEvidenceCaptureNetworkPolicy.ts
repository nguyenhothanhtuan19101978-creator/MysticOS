import { isIP } from "node:net";

export type LotteryEvidenceNetworkPolicyResult =
  | { readonly valid: true }
  | { readonly valid: false; readonly reason: string };

const IPV4_BLOCKED_CIDRS: readonly [string, number][] = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
  ["255.255.255.255", 32],
];
function ipv4ToNumber(address: string): number | null {
  const parts = address.split(".");
  if (parts.length !== 4) return null;
  const octets = parts.map(part => {
    if (!/^\d{1,3}$/.test(part)) return -1;
    const value = Number(part);
    return value >= 0 && value <= 255 ? value : -1;
  });
  if (octets.some(value => value < 0)) return null;
  return (((octets[0] * 256 + octets[1]) * 256 + octets[2]) * 256 + octets[3]);
}

function isBlockedIpv4(address: string): boolean {
  const value = ipv4ToNumber(address);
  if (value === null) return true;

  return IPV4_BLOCKED_CIDRS.some(([network, prefix]) => {
    const base = ipv4ToNumber(network);
    if (base === null) return true;
    const shift = BigInt(32 - prefix);
    return (BigInt(value) >> shift) === (BigInt(base) >> shift);
  });
}

function ipv6ToBigInt(address: string): bigint | null {
  if (address.includes("%")) return null;
  let value = address.toLowerCase();

  if (value.includes(".")) {
    const lastColon = value.lastIndexOf(":");
    if (lastColon < 0) return null;
    const ipv4 = ipv4ToNumber(value.slice(lastColon + 1));
    if (ipv4 === null) return null;
    const high = ((ipv4 >>> 16) & 0xffff).toString(16);
    const low = (ipv4 & 0xffff).toString(16);
    value = value.slice(0, lastColon + 1) + high + ":" + low;
  }

  const halves = value.split("::");
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(":") : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const missing = 8 - left.length - right.length;
  if ((halves.length === 1 && missing !== 0) || (halves.length === 2 && missing < 1)) return null;
  const groups = [...left, ...Array.from({ length: missing }, () => "0"), ...right];
  if (groups.length !== 8 || groups.some(group => !/^[0-9a-f]{1,4}$/.test(group))) return null;

  return groups.reduce((result, group) => (result << 16n) | BigInt("0x" + group), 0n);
}

const IPV6_BLOCKED_CIDRS: readonly [string, number][] = [
  // Non-global / reserved / translation ranges
  ["::", 128],
  ["::1", 128],
  ["::ffff:0:0", 96],       // IPv4-mapped
  ["64:ff9b::", 96],        // Well-known NAT64
  ["64:ff9b:1::", 48],      // Local-use NAT64
  ["100::", 64],            // Discard-only
  ["100:0:0:1::", 64],      // Dummy IPv6 prefix

  // IANA IPv6 special-purpose ranges within global-unicast space
  ["2001::", 23],           // IETF protocol assignments (conservative deny)
  ["2001:2::", 48],         // Benchmarking
  ["2001:3::", 32],         // AMT
  ["2001:4:112::", 48],     // AS112-v6
  ["2001:10::", 28],        // Deprecated ORCHID
  ["2001:20::", 28],        // ORCHIDv2
  ["2001:30::", 28],        // Drone Remote ID DETs
  ["2001:db8::", 32],       // Documentation
  ["2002::", 16],           // 6to4 transition
  ["2620:4f:8000::", 48],   // AS112 direct delegation
  ["3fff::", 20],           // Documentation
  ["5f00::", 16],           // SRv6 SIDs

  // Scoped / non-global
  ["fc00::", 7],            // Unique-local
  ["fe80::", 10],           // Link-local
  ["ff00::", 8],            // Multicast
];

function isBlockedIpv6(address: string): boolean {
  const value = ipv6ToBigInt(address);
  if (value === null) return true;

  // Only global-unicast space 2000::/3 is eligible for outbound capture.
  if ((value >> 125n) !== 1n) return true;

  return IPV6_BLOCKED_CIDRS.some(([network, prefix]) => {
    const base = ipv6ToBigInt(network);
    if (base === null) return true;
    const shift = BigInt(128 - prefix);
    return (value >> shift) === (base >> shift);
  });
}

/** Conservative address filter. All DNS answers must pass before any connection is attempted. */
export function isPublicLotteryEvidenceCaptureIp(address: string): boolean {
  const version = isIP(address);
  if (version === 4) return !isBlockedIpv4(address);
  if (version === 6) return !isBlockedIpv6(address);
  return false;
}

export function validateLotteryEvidenceCaptureHttpsUrl(rawUrl: string): LotteryEvidenceNetworkPolicyResult {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return { valid: false, reason: "Destination URL is invalid" };
  }

  if (url.protocol !== "https:") {
    return { valid: false, reason: "Destination must use HTTPS" };
  }
  if (!url.hostname || url.username || url.password) {
    return { valid: false, reason: "Destination must have a hostname and no credentials" };
  }
  if (url.port && url.port !== "443") {
    return { valid: false, reason: "Only the standard HTTPS port 443 is allowed" };
  }

  const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".home.arpa") ||
    hostname.endsWith(".test") ||
    hostname.endsWith(".example") ||
    hostname.endsWith(".invalid") ||
    hostname.endsWith(".onion")
  ) {
    return { valid: false, reason: "Local and internal hostnames are not allowed" };
  }
  if (isIP(hostname) !== 0 && !isPublicLotteryEvidenceCaptureIp(hostname)) {
    return { valid: false, reason: "Literal IP destination is not globally routable" };
  }

  return { valid: true };
}

/** Reject the entire DNS answer set if any answer is non-public or malformed. */
export function validateLotteryEvidenceCaptureResolvedAddresses(
  addresses: readonly string[],
): LotteryEvidenceNetworkPolicyResult {
  if (addresses.length === 0) {
    return { valid: false, reason: "DNS returned no destination addresses" };
  }
  if (addresses.some(address => !isPublicLotteryEvidenceCaptureIp(address))) {
    return { valid: false, reason: "DNS answer set contains a non-public or invalid IP address" };
  }
  return { valid: true };
}
