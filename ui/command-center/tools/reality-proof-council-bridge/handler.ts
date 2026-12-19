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
export const MAX_REALITY_PROOF_COUNCIL_HEADER_BYTES = 16 * 1024;

export interface RealityProofCouncilBridgeOptions {
  readonly allowedOrigins: ReadonlySet<string>;
  readonly verify: () => Promise<DurableRealityProofVerification | null>;
  readonly maxConcurrentRequests?: number;
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  if (res.destroyed || res.writableEnded) return;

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

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let size = 0;
    let settled = false;

    const cleanup = () => {
      req.off("data", onData);
      req.off("end", onEnd);
      req.off("error", onError);
      req.off("aborted", onAborted);
    };

    const finish = (
      result:
        | { readonly kind: "body"; readonly value: unknown }
        | { readonly kind: "too-large" }
        | { readonly kind: "invalid" },
    ) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(result);
    };

    const onData = (chunk: Buffer | string) => {
      const part = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      size += part.byteLength;

      if (size > MAX_REALITY_PROOF_COUNCIL_REQUEST_BYTES) {
        finish({ kind: "too-large" });
        req.resume();
        return;
      }

      chunks.push(part);
    };

    const onEnd = () => {
      if (size === 0) {
        finish({ kind: "invalid" });
        return;
      }

      try {
        const decoded = new TextDecoder("utf-8", { fatal: true }).decode(
          Buffer.concat(chunks),
        );
        finish({ kind: "body", value: JSON.parse(decoded) as unknown });
      } catch {
        finish({ kind: "invalid" });
      }
    };

    const onError = () => finish({ kind: "invalid" });
    const onAborted = () => finish({ kind: "invalid" });

    req.on("data", onData);
    req.once("end", onEnd);
    req.once("error", onError);
    req.once("aborted", onAborted);
  });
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

  const server = createServer(
    { maxHeaderSize: MAX_REALITY_PROOF_COUNCIL_HEADER_BYTES },
    async (req, res) => {
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Vary", "Origin");

      const hostValues = req.headersDistinct.host;
      if (!hostValues || hostValues.length !== 1) {
        sendJson(res, 400, { error: "Exactly one Host header is required" });
        return;
      }

      const requestTarget = req.url ?? "";
      if (!requestTarget.startsWith("/") || requestTarget.startsWith("//")) {
        sendJson(res, 400, { error: "Origin-form request target required" });
        return;
      }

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

      const originValues = req.headersDistinct.origin;
      if (
        (originValues !== undefined && originValues.length !== 1) ||
        !allowedOrigin(req.headers.origin, options.allowedOrigins)
      ) {
        sendJson(res, 403, { error: "Origin is not allowed" });
        return;
      }

      const fetchSite = req.headers["sec-fetch-site"];
      if (fetchSite !== undefined && fetchSite !== "same-origin") {
        sendJson(res, 403, { error: "Same-origin request required" });
        return;
      }

      const contentTypeValues = req.headersDistinct["content-type"];
      if (!contentTypeValues || contentTypeValues.length !== 1) {
        sendJson(res, 415, {
          error: "Exactly one JSON content type is required",
        });
        return;
      }
      const contentType = contentTypeValues[0] ?? "";
      if (
        contentType.split(";")[0].trim().toLowerCase() !== "application/json"
      ) {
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
    },
  );
  server.maxHeadersCount = 0;
  server.maxConnections = 8;
  server.requestTimeout = 30_000;
  server.headersTimeout = 10_000;
  server.connectionsCheckingInterval = 1_000;
  return server;
}
