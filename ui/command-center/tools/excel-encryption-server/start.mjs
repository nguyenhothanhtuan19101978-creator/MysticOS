import { createRequire } from "node:module";
import { createServer } from "node:http";
import { isIP } from "node:net";
import { timingSafeEqual } from "node:crypto";
import { handleLocalServiceHealth } from "../service-health/LocalServiceHealth.ts";

const require = createRequire(import.meta.url);
const officeCrypto = require("officecrypto-tool");

const HOST = "127.0.0.1";
const PORT = Number(process.env.MYSTICOS_EXCEL_ENCRYPTION_PORT ?? "5178");
const TOKEN = process.env.MYSTICOS_EXCEL_ENCRYPTION_SERVICE_TOKEN ?? "";
const TRUSTED_PROXIES = new Set(
  (process.env.MYSTICOS_EXCEL_ENCRYPTION_TRUSTED_PROXY_ADDRESSES ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean),
);
const MAX_FILE_BYTES = 32 * 1024 * 1024;
const MAX_BODY_BYTES = 44 * 1024 * 1024;
const BASE_PATH = "/__mysticos/excel-encryption";

function normalizeAddress(address) {
  if (!address) return null;
  const value = address.startsWith("::ffff:") ? address.slice(7) : address;
  return isIP(value) ? value : null;
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.end(JSON.stringify(payload));
}

function isAuthorized(req) {
  const header = req.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) return false;
  const supplied = Buffer.from(header.slice(7), "utf8");
  const expected = Buffer.from(TOKEN, "utf8");
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

async function readJson(req) {
  const declared = req.headers["content-length"];
  if (declared !== undefined) {
    const length = Number(declared);
    if (!Number.isSafeInteger(length) || length < 1 || length > MAX_BODY_BYTES) {
      req.resume();
      return null;
    }
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    const part = Buffer.from(chunk);
    size += part.byteLength;
    if (size > MAX_BODY_BYTES) {
      req.resume();
      return null;
    }
    chunks.push(part);
  }
  if (size === 0) return null;
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return null;
  }
}

function decodeFile(value) {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.length > Math.ceil(MAX_FILE_BYTES * 4 / 3) + 8 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(value)
  ) {
    throw new Error("Invalid workbook data");
  }
  const bytes = Buffer.from(value, "base64");
  if (bytes.length === 0 || bytes.length > MAX_FILE_BYTES) {
    throw new Error("Workbook size is outside the allowed limit");
  }
  return bytes;
}

function validatePassword(value) {
  if (typeof value !== "string" || value.length < 1 || value.length > 255) {
    throw new Error("Password must contain between 1 and 255 characters");
  }
  return value;
}

if (
  !Number.isInteger(PORT) || PORT < 1 || PORT > 65535 ||
  TOKEN.length < 32 ||
  TRUSTED_PROXIES.size === 0 ||
  [...TRUSTED_PROXIES].some((address) => normalizeAddress(address) !== address)
) {
  throw new Error(
    "Configure a valid MYSTICOS_EXCEL_ENCRYPTION_PORT, a 32+ character service token, and normalized trusted proxy IP addresses.",
  );
}

const server = createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");

  if (handleLocalServiceHealth(req, res, () => true)) return;

  const peer = normalizeAddress(req.socket.remoteAddress);
  if (!peer || !TRUSTED_PROXIES.has(peer)) {
    sendJson(res, 403, { error: "Trusted local proxy required" });
    return;
  }
  if (!isAuthorized(req)) {
    sendJson(res, 401, { error: "Unauthorized" });
    return;
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    sendJson(res, 405, { error: "Method Not Allowed" });
    return;
  }
  if ((req.headers["content-type"] ?? "").split(";")[0].trim().toLowerCase() !== "application/json") {
    sendJson(res, 415, { error: "JSON content type required" });
    return;
  }

  const body = await readJson(req);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    sendJson(res, 400, { error: "Invalid request" });
    return;
  }

  const operation = req.url;
  try {
    if (operation === BASE_PATH + "/inspect") {
      if (Object.keys(body).sort().join(",") !== "data") {
        sendJson(res, 400, { error: "Invalid inspect request" });
        return;
      }
      const bytes = decodeFile(body.data);
      sendJson(res, 200, { encrypted: officeCrypto.isEncrypted(bytes) });
      return;
    }

    if (operation === BASE_PATH + "/encrypt" || operation === BASE_PATH + "/decrypt") {
      if (Object.keys(body).sort().join(",") !== "data,password") {
        sendJson(res, 400, { error: "Invalid workbook request" });
        return;
      }
      const bytes = decodeFile(body.data);
      const password = validatePassword(body.password);

      if (operation.endsWith("/encrypt")) {
        if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
          throw new Error("Only valid XLSX package bytes can be encrypted");
        }
        const encrypted = officeCrypto.encrypt(bytes, { password });
        if (!Buffer.isBuffer(encrypted) || encrypted.length === 0 || !officeCrypto.isEncrypted(encrypted)) {
          throw new Error("Encryption failed");
        }
        const verification = await officeCrypto.decrypt(encrypted, { password });
        if (!Buffer.isBuffer(verification) || !verification.equals(bytes)) {
          throw new Error("Encrypted workbook verification failed");
        }
        sendJson(res, 200, { data: encrypted.toString("base64") });
        return;
      }

      try {
        const decrypted = await officeCrypto.decrypt(bytes, { password });
        if (
          !Buffer.isBuffer(decrypted) ||
          decrypted.length < 4 ||
          decrypted.length > MAX_FILE_BYTES ||
          decrypted[0] !== 0x50 ||
          decrypted[1] !== 0x4b
        ) {
          throw new Error("Decryption did not produce a valid XLSX package");
        }
        sendJson(res, 200, { data: decrypted.toString("base64") });
      } catch {
        sendJson(res, 400, { error: "Incorrect password or unsupported encrypted workbook." });
      }
      return;
    }

    sendJson(res, 404, { error: "Not Found" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const clientError = /Invalid|outside the allowed|Password must/.test(message);
    sendJson(res, clientError ? 400 : 500, {
      error: clientError ? message : "Workbook encryption service failed.",
    });
  }
});

server.headersTimeout = 10_000;
server.requestTimeout = 120_000;
server.keepAliveTimeout = 5_000;
server.maxHeadersCount = 32;
server.maxConnections = 8;

server.listen(PORT, HOST, () => {
  console.info("[excel-encryption] service ready", { host: HOST, port: PORT });
});

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  server.close((error) => {
    if (error) process.exitCode = 1;
  });
  setTimeout(() => server.closeAllConnections(), 5_000).unref();
}
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
