import type { IncomingMessage, ServerResponse } from "node:http";
import { isIP } from "node:net";

export const LOCAL_SERVICE_LIVE_PATH = "/_ops/live";
export const LOCAL_SERVICE_READY_PATH = "/_ops/ready";

export type LocalServiceReadiness = () => boolean;

function isLoopbackPeer(address: string | undefined): boolean {
  if (!address) return false;
  const normalized = address.toLowerCase();
  if (normalized === "::1" || normalized === "0:0:0:0:0:0:0:1") return true;

  const ipv4Mapped = normalized.startsWith("::ffff:")
    ? normalized.slice("::ffff:".length)
    : normalized;
  if (isIP(ipv4Mapped) !== 4) return false;

  const octets = ipv4Mapped.split(".").map(Number);
  return octets.length === 4 && octets[0] === 127 &&
    octets.every((octet) => Number.isInteger(octet) && octet >= 0 && octet <= 255);
}

/**
 * Handles the fixed, redacted local Operations Manager health routes.
 * Returns true when the request path belongs to this contract. Remote peers
 * receive an ordinary 404 and no health-route disclosure.
 */
export function handleLocalServiceHealth(
  req: IncomingMessage,
  res: ServerResponse,
  isReady: LocalServiceReadiness,
): boolean {
  const path = req.url;
  if (path !== LOCAL_SERVICE_LIVE_PATH && path !== LOCAL_SERVICE_READY_PATH) {
    return false;
  }

  if (req.method !== "GET") {
    res.statusCode = 404;
    res.setHeader("Cache-Control", "no-store");
    res.end();
    return true;
  }

  if (!isLoopbackPeer(req.socket.remoteAddress)) {
    res.statusCode = 404;
    res.setHeader("Cache-Control", "no-store");
    res.end();
    return true;
  }

  const live = path === LOCAL_SERVICE_LIVE_PATH;
  const ready = live || isReady();

  res.statusCode = ready ? 200 : 503;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Content-Length", String(Buffer.byteLength(
    live ? '{"status":"live"}' : ready ? '{"status":"ready"}' : '{"status":"not_ready"}',
    "utf8",
  )));
  res.setHeader("Cache-Control", "no-store");
  res.end(live ? '{"status":"live"}' : ready ? '{"status":"ready"}' : '{"status":"not_ready"}');
  return true;
}
