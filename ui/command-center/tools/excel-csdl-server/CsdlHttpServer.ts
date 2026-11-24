import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { isIP } from "node:net";
import { timingSafeEqual } from "node:crypto";
import { CsdlWorkbookReader } from "./CsdlWorkbookReader.js";
import { handleLocalServiceHealth } from "../service-health/LocalServiceHealth.js";

const PATH = "/__mysticos/excel-csdl/lookup";
const MAX_BODY_BYTES = 4 * 1024;

export interface CsdlHttpServerOptions {
  readonly reader: CsdlWorkbookReader;
  readonly trustedProxyAddresses: ReadonlySet<string>;
  readonly serviceToken: string;
}

function normalizeAddress(address: string | undefined): string | null {
  if (!address) return null;
  const value = address.startsWith("::ffff:") ? address.slice(7) : address;
  return isIP(value) ? value : null;
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.end(JSON.stringify(body));
}

function authorized(req: IncomingMessage, token: string): boolean {
  const header = req.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) return false;
  const supplied = Buffer.from(header.slice(7), "utf8");
  const expected = Buffer.from(token, "utf8");
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

async function readJson(req: IncomingMessage): Promise<unknown | null> {
  const declared = req.headers["content-length"];
  if (declared !== undefined) {
    const length = Number(declared);
    if (!Number.isSafeInteger(length) || length < 1 || length > MAX_BODY_BYTES) {
      req.resume();
      return null;
    }
  }
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const part = Buffer.from(chunk);
    size += part.byteLength;
    if (size > MAX_BODY_BYTES) {
      chunks.length = 0;
      req.resume();
      return null;
    }
    chunks.push(part);
  }
  if (size === 0) return null;
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function createCsdlHttpServer(options: CsdlHttpServerOptions) {
  if (options.trustedProxyAddresses.size === 0) {
    throw new Error("CSDL service requires at least one trusted proxy address");
  }
  if (options.serviceToken.length < 32) {
    throw new Error("CSDL service token must contain at least 32 characters");
  }
  for (const address of options.trustedProxyAddresses) {
    if (normalizeAddress(address) !== address) {
      throw new Error("Trusted proxy addresses must be normalized IP literals");
    }
  }

  return createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");

    if (handleLocalServiceHealth(req, res, () => true)) return;

    const peer = normalizeAddress(req.socket.remoteAddress);
    if (!peer || !options.trustedProxyAddresses.has(peer)) {
      sendJson(res, 403, { error: "Trusted reverse proxy required" });
      return;
    }

    if (req.url !== PATH) {
      sendJson(res, 404, { error: "Not Found" });
      return;
    }
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      sendJson(res, 405, { error: "Method Not Allowed" });
      return;
    }
    if (!authorized(req, options.serviceToken)) {
      sendJson(res, 401, { error: "Unauthorized" });
      return;
    }
    if ((req.headers["content-type"] ?? "").split(";")[0].trim().toLowerCase() !== "application/json") {
      sendJson(res, 415, { error: "JSON content type required" });
      return;
    }

    const body = await readJson(req);
    if (
      !isRecord(body) ||
      Object.keys(body).sort().join(",") !== "columnIndex,lookupValue,range,sheetName"
    ) {
      sendJson(res, 400, { error: "Invalid lookup request" });
      return;
    }

    try {
      const result = await options.reader.lookup({
        sheetName: body.sheetName as string,
        range: body.range as string,
        lookupValue: body.lookupValue as string | number | boolean,
        columnIndex: body.columnIndex as number,
      });
      sendJson(res, 200, result);
        } catch (error) {
      const message = error instanceof Error ? error.message : "CSDL lookup failed";

      console.error("[excel-csdl] lookup failed:", error);

      const clientError =
        /Invalid|Only the CSDL|must be|exceeds|out of range/.test(message);

      sendJson(res, clientError ? 400 : 503, {
        error: clientError ? message : "CSDL source unavailable",
      });
    }
  });
}
