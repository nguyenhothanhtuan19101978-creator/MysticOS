import { createPublicKey } from "node:crypto";
import { createRealityProofCouncilBridgeServer } from "./handler.js";
import { HttpRealityProofAttestationExchange } from "../../src/core/bicanh/evidence/verification/HttpRealityProofAttestationExchange.js";
import { LiveCouncilBicanhRealityProofVerificationProvider } from "../../src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.js";

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error("Missing required environment variable: " + name);
  }
  return value;
}

function isLoopback(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

function requiredOriginList(): Set<string> {
  const configured = required("MYSTICOS_REALITY_COUNCIL_BRIDGE_ALLOWED_ORIGINS");
  const origins = configured.split(",").map((value) => value.trim()).filter(Boolean);
  const allowed = new Set<string>();

  for (const value of origins) {
    let origin: URL;
    try {
      origin = new URL(value);
    } catch {
      throw new Error("Allowed origins must be exact origin URLs");
    }

    if (
      origin.origin !== value ||
      origin.pathname !== "/" ||
      origin.search ||
      origin.hash ||
      origin.username ||
      origin.password ||
      !["http:", "https:"].includes(origin.protocol) ||
      (origin.protocol === "http:" && !isLoopback(origin.hostname))
    ) {
      throw new Error(
        "Allowed origins must be exact HTTPS origins (HTTP is allowed only for loopback)",
      );
    }
    allowed.add(origin.origin);
  }

  if (allowed.size === 0) {
    throw new Error("At least one allowed browser origin is required");
  }

  return allowed;
}

function loadConfig() {
  const targetUrl = required("MYSTICOS_REALITY_TARGET_URL");
  let target: URL;
  try {
    target = new URL(targetUrl);
  } catch {
    throw new Error("MYSTICOS_REALITY_TARGET_URL is invalid");
  }
  if (
    !["http:", "https:"].includes(target.protocol) ||
    target.username ||
    target.password ||
    target.hash ||
    (target.protocol === "http:" && !isLoopback(target.hostname))
  ) {
    throw new Error(
      "Reality Proof target must be HTTPS, or HTTP on loopback, without credentials or fragments",
    );
  }

  const expectedFingerprint = required("MYSTICOS_REALITY_EXPECTED_FINGERPRINT");
  if (!/^[a-f0-9]{64}$/i.test(expectedFingerprint)) {
    throw new Error("MYSTICOS_REALITY_EXPECTED_FINGERPRINT must be 64 hexadecimal characters");
  }

  const publicKey = required("MYSTICOS_REALITY_PUBLIC_KEY_PEM").replace(/\\n/g, "\n");
  try {
    createPublicKey(publicKey);
  } catch {
    throw new Error("MYSTICOS_REALITY_PUBLIC_KEY_PEM is not a valid public key");
  }

  const accessToken = required("MYSTICOS_REALITY_ACCESS_TOKEN");
  if (accessToken.length < 32) {
    throw new Error("MYSTICOS_REALITY_ACCESS_TOKEN must contain at least 32 characters");
  }

  const port = Number(process.env.MYSTICOS_REALITY_COUNCIL_BRIDGE_PORT ?? "5175");
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("MYSTICOS_REALITY_COUNCIL_BRIDGE_PORT must be a valid TCP port");
  }

  const host = (process.env.MYSTICOS_REALITY_COUNCIL_BRIDGE_HOST ?? "127.0.0.1").trim();
  if (!host) throw new Error("MYSTICOS_REALITY_COUNCIL_BRIDGE_HOST must not be empty");

  return {
    targetUrl: target.href,
    expectedFingerprint: expectedFingerprint.toLowerCase(),
    publicKey,
    accessToken,
    allowedOrigins: requiredOriginList(),
    port,
    host,
    verifierUrl: process.env.MYSTICOS_REALITY_VERIFIER_URL?.trim(),
  };
}

const config = loadConfig();
const exchange = new HttpRealityProofAttestationExchange({
  accessToken: config.accessToken,
  ...(config.verifierUrl ? { baseUrl: config.verifierUrl } : {}),
});
const verifier = new LiveCouncilBicanhRealityProofVerificationProvider({
  targetUrl: config.targetUrl,
  expectedFingerprint: config.expectedFingerprint,
  attestationPublicKey: config.publicKey,
  attestationExchange: exchange,
});
const server = createRealityProofCouncilBridgeServer({
  allowedOrigins: config.allowedOrigins,
  verify: (resource) => verifier.verify(resource),
  maxConcurrentRequests: 2,
});

server.listen(config.port, config.host, () => {
  console.info("Reality Proof Council bridge listening", {
    host: config.host,
    port: config.port,
    targetHost: new URL(config.targetUrl).hostname,
    allowedOriginCount: config.allowedOrigins.size,
  });
});

function shutdown() {
  server.close((error) => {
    if (error) {
      console.error("Reality Proof Council bridge shutdown failed");
      process.exitCode = 1;
    }
  });
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
