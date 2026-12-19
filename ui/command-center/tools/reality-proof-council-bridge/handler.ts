import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import type { DurableRealityProofVerification } from "../../src/core/bicanh/evidence/verification/DurableRealityProofVerificationContract.js";
import { handleLocalServiceHealth } from "../service-health/LocalServiceHealth.js";

export const REALITY_PROOF_COUNCIL_BRIDGE_PATH =
  "/__mysticos/council/reality-proof-verification";

export const MAX_REALITY_PROOF_COUNCIL_REQUEST_BYTES = 8 * 1024;

export interface RealityProofCouncilBridgeOptions {
  readonly allowedOrigins: ReadonlySet<string>;
  readonly verify: () => Promise<DurableRealityProofVerification | null>;
  readonly maxConcurrentRequests?: number;
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(JSON.stringify(body));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function allowedOrigin(
  originHeader: string | undefined,
  allowed: ReadonlySet<string>,
): boolean {
  if (!originHeader) return false;

  try {
    const origin = new URL(originHeader);
    return (
      origin.origin === originHeader &&
      origin.pathname === "/" &&
      !origin.search &&
      !origin.hash &&
      allowed.has(origin.origin)
    );
  } catch {
    return false;
  }
}

async function readRequestBody(
  req: IncomingMessage,
): Promise<
  | { readonly kind: "body"; readonly value: unknown }
  | { readonly kind: "too-large" }
  | { readonly kind: "invalid" }
> {
  const declaredLength = req.headers["content-length"];
  if (declaredLength !== undefined) {
    const length = Number(declaredLength);
    if (
      !Number.isSafeInteger(length) ||
      length < 0 ||
      length > MAX_REALITY_PROOF_COUNCIL_REQUEST_BYTES
    ) {
      req.resume();
      return { kind: "too-large" };
    }
  }

  const chunks: Buffer[] = [];
  let size = 0;
  let tooLarge = false;

  for await (const chunk of req) {
    const part = Buffer.from(chunk);
    size += part.byteLength;
    if (size > MAX_REALITY_PROOF_COUNCIL_REQUEST_BYTES) {
      tooLarge = true;
      continue;
    }
    if (!tooLarge) chunks.push(part);
  }

  if (tooLarge) return { kind: "too-large" };
  if (size === 0) return { kind: "invalid" };

  try {
    return {
      kind: "body",
      value: JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown,
    };
  } catch {
    return { kind: "invalid" };
  }
}

/**
 * Node-only HTTP endpoint consumed by HttpCouncilBicanhRealityProofVerificationProvider.
 * Keep this module and the verifier credentials out of browser imports.
 */
export function createRealityProofCouncilBridgeServer(
  options: RealityProofCouncilBridgeOptions,
) {
  const maxConcurrentRequests = options.maxConcurrentRequests ?? 2;
  if (
    !Number.isSafeInteger(maxConcurrentRequests) ||
    maxConcurrentRequests < 1 ||
    maxConcurrentRequests > 8
  ) {
    throw new Error("Reality Proof bridge concurrency must be between 1 and 8");
  }
  if (options.allowedOrigins.size === 0) {
    throw new Error(
      "Reality Proof bridge requires at least one allowed origin",
    );
  }

  let inFlight = 0;

  return createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Vary", "Origin");

    if (handleLocalServiceHealth(req, res, () => true)) return;

    let requestUrl: URL;
    try {
      requestUrl = new URL(req.url ?? "/", "http://localhost");
    } catch {
      sendJson(res, 400, { error: "Invalid request URL" });
      return;
    }

    if (
      requestUrl.pathname !== REALITY_PROOF_COUNCIL_BRIDGE_PATH ||
      requestUrl.search ||
      requestUrl.hash
    ) {
      sendJson(res, 404, { error: "Not Found" });
      return;
    }

    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      sendJson(res, 405, { error: "Method Not Allowed" });
      return;
    }

    if (!allowedOrigin(req.headers.origin, options.allowedOrigins)) {
      sendJson(res, 403, { error: "Origin is not allowed" });
      return;
    }

    const fetchSite = req.headers["sec-fetch-site"];
    if (fetchSite !== undefined && fetchSite !== "same-origin") {
      sendJson(res, 403, { error: "Same-origin request required" });
      return;
    }

    const contentType = req.headers["content-type"] ?? "";
    if (contentType.split(";")[0].trim().toLowerCase() !== "application/json") {
      sendJson(res, 415, { error: "JSON content type required" });
      return;
    }

    const parsed = await readRequestBody(req);
    if (parsed.kind === "too-large") {
      sendJson(res, 413, { error: "Request body too large" });
      return;
    }
    if (
      parsed.kind !== "body" ||
      !isRecord(parsed.value) ||
      Object.keys(parsed.value).length !== 0
    ) {
      sendJson(res, 400, {
        error: "An empty verification request object is required",
      });
      return;
    }

    if (inFlight >= maxConcurrentRequests) {
      res.setHeader("Retry-After", "5");
      sendJson(res, 503, { error: "Reality Proof verification is busy" });
      return;
    }

    inFlight += 1;
    try {
      const result = await options.verify();
      if (result === null) {
        sendJson(res, 503, {
          error: "Reality Proof verification is unavailable",
        });
        return;
      }
      sendJson(res, 200, result);
    } catch {
      if (!res.writableEnded) {
        sendJson(res, 503, { error: "Reality Proof verification failed" });
      }
    } finally {
      inFlight -= 1;
    }
  });
}
