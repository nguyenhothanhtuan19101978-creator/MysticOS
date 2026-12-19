import { createServer } from "node:http";
import { resolve } from "node:path";
import { LiveBrowserRealityProofArtifactProducer } from "../../src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactProducer.js";
import { RealityProofAttestationNodeHandler } from "../../src/core/bicanh/evidence/verification/RealityProofAttestationNodeHandler.js";
import { RealityProofAttestationService } from "../../src/core/bicanh/evidence/verification/RealityProofAttestationService.js";
import { SqliteRealityProofNonceStore } from "../../src/core/bicanh/evidence/verification/SqliteRealityProofNonceStore.js";
import {
  assertLoopbackVerifierHost,
  assertRealityProofTargetHost,
} from "./VerifierHostPolicy.js";
import { handleLocalServiceHealth } from "../service-health/LocalServiceHealth.js";

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function loadConfig() {
  const targetUrl = required("MYSTICOS_REALITY_TARGET_URL");
  const allowedTargetHosts = required("MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS")
    .split(",")
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean);
  const privateKey = required("MYSTICOS_REALITY_PRIVATE_KEY_PEM").replace(
    /\\n/g,
    "\n",
  );
  const accessToken = required("MYSTICOS_REALITY_ACCESS_TOKEN");
  const databasePath = resolve(required("MYSTICOS_REALITY_NONCE_DB_PATH"));
  const port = Number(process.env.MYSTICOS_REALITY_VERIFIER_PORT ?? "5174");
  const host = (
    process.env.MYSTICOS_REALITY_VERIFIER_HOST ?? "127.0.0.1"
  ).trim();

  assertLoopbackVerifierHost(host);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("MYSTICOS_REALITY_VERIFIER_PORT must be a valid TCP port");
  }
  if (accessToken.length < 32) {
    throw new Error(
      "MYSTICOS_REALITY_ACCESS_TOKEN must contain at least 32 characters",
    );
  }
  if (allowedTargetHosts.length === 0) {
    throw new Error(
      "MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS must list approved hostnames",
    );
  }
  assertRealityProofTargetHost(targetUrl, allowedTargetHosts);

  return {
    targetUrl,
    allowedTargetHosts,
    privateKey,
    accessToken,
    databasePath,
    port,
    host,
  };
}

const config = loadConfig();
const nonceStore = new SqliteRealityProofNonceStore(config.databasePath);
const producer = new LiveBrowserRealityProofArtifactProducer({
  targetUrl: config.targetUrl,
  allowedTargetHosts: config.allowedTargetHosts,
  headless: true,
});
const service = new RealityProofAttestationService({
  targetUrl: config.targetUrl,
  allowedTargetHosts: config.allowedTargetHosts,
  privateKey: config.privateKey,
  verifierVersion:
    process.env.MYSTICOS_REALITY_VERIFIER_VERSION?.trim() ||
    "mysticos-reality-verifier/3",
  nonceStore,
  producer,
});
const handler = new RealityProofAttestationNodeHandler(
  service,
  config.accessToken,
);

const server = createServer(async (req, res) => {
  if (handleLocalServiceHealth(req, res, () => true)) return;

  const path = new URL(req.url ?? "/", "http://localhost").pathname;
  const prefix = "/__mysticos/reality-proof";
  if (path !== prefix + "/challenge" && path !== prefix + "/attest") {
    res.statusCode = 404;
    res.setHeader("Cache-Control", "no-store");
    res.end("Not Found");
    return;
  }

  // The handler receives only its two fixed route names, never a caller-chosen URL.
  req.url = path.slice(prefix.length);
  try {
    await handler.handle(req, res);
  } catch {
    if (!res.headersSent) {
      res.statusCode = 503;
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify({ error: "Reality Proof verifier unavailable" }));
    } else {
      res.destroy();
    }
  }
});

server.listen(config.port, config.host, () => {
  console.info("Reality Proof verifier listening", {
    host: config.host,
    port: config.port,
    targetHost: new URL(config.targetUrl).hostname,
    // Never log target query strings, keys, tokens, or nonce values.
  });
});

function shutdown() {
  server.close(() => {
    nonceStore.close();
    process.exit(0);
  });
}
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
