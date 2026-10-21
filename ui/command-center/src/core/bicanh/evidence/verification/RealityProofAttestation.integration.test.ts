import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { LiveBrowserRealityProofArtifactProducer } from "../artifact/BrowserRealityProofArtifactProducer.js";
import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";
import { Sha256BrowserRealityProofTargetFingerprint } from "../fingerprint/Sha256BrowserRealityProofTargetFingerprint.js";
import { HttpRealityProofAttestationExchange } from "./HttpRealityProofAttestationExchange.js";
import { LiveCouncilBicanhRealityProofVerificationProvider } from "./LiveCouncilBicanhRealityProofVerificationProvider.js";
import { RealityProofAttestationNodeHandler } from "./RealityProofAttestationNodeHandler.js";
import { RealityProofAttestationService } from "./RealityProofAttestationService.js";
import { SqliteRealityProofNonceStore } from "./SqliteRealityProofNonceStore.js";

const ACCESS_TOKEN = "reality-proof-integration-test-token-48chars";

interface Harness {
  readonly targetUrl: string;
  readonly verify: () => Promise<Awaited<ReturnType<LiveCouncilBicanhRealityProofVerificationProvider["verify"]>>>;
  readonly close: () => Promise<void>;
}

function baselineArtifact(targetUrl: string): BrowserRealityProofArtifact {
  // This is a predeclared test baseline, not a fingerprint calculated from
  // the artifact returned by the verification request. Capture ID/time are
  // intentionally volatile and excluded by TARGET_FINGERPRINT_V1.
  return {
    kind: "BROWSER_REALITY_PROOF_ARTIFACT",
    version: "1.0",
    proofId: "reviewed-integration-test-baseline",
    valid: true,
    source: "REAL_BROWSER_SCREENSHOT",
    url: targetUrl,
    title: "Reality Proof integration target",
    capturedAt: "2026-01-01T00:00:00.000Z",
    content: {
      visibleText: "Reality Proof integration target",
      headings: ["Reality Proof integration target"],
      counts: { headings: 1, interactive: 0, totalElements: 1 },
    },
    viewport: { width: 1280, height: 720 },
    realityState: "OBSERVED",
    confidence: "HIGH",
    signals: [
      "REAL_SCREENSHOT_PRESENT",
      "PNG_SIGNATURE_VALID",
      "REAL_VIEWPORT_VALID",
      "BROWSER_REALITY_REACHABLE",
    ],
    proof: {
      screenshotPresent: true,
      pngSignatureValid: true,
      viewportValid: true,
      browserRealityReachable: true,
      evidenceAccepted: true,
    },
  };
}

async function createHarness(tamperAttestation = false): Promise<Harness> {
  const directory = mkdtempSync(join(tmpdir(), "mysticos-reality-proof-http-"));
  const databasePath = join(directory, "nonces.sqlite");
  const nonceStore = new SqliteRealityProofNonceStore(databasePath);
  const { privateKey, publicKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });

  let handler: RealityProofAttestationNodeHandler | undefined;
  const server = createServer(async (req, res) => {
    const pathname = new URL(req.url ?? "/", "http://127.0.0.1").pathname;

    if (req.method === "GET" && pathname === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(
        "<!doctype html><html><head><title>Reality Proof integration target</title></head><body><main><h1>Reality Proof integration target</h1></main></body></html>",
      );
      return;
    }

    const prefix = "/__mysticos/reality-proof";
    if (
      pathname !== prefix + "/challenge" &&
      pathname !== prefix + "/attest"
    ) {
      res.writeHead(404, { "Cache-Control": "no-store" });
      res.end("Not Found");
      return;
    }

    if (!handler) {
      res.writeHead(503, { "Cache-Control": "no-store" });
      res.end("Verifier not initialized");
      return;
    }

    req.url = pathname.slice(prefix.length);
    await handler.handle(req, res);
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      server.removeListener("error", reject);
      resolve();
    });
  });

  const address = server.address() as AddressInfo;
  const targetUrl = `http://127.0.0.1:${address.port}/`;
  const fingerprintAuthority = new Sha256BrowserRealityProofTargetFingerprint();
  const expectedFingerprint = fingerprintAuthority.fingerprint(
    baselineArtifact(targetUrl),
  ).fingerprint;

  const producer = new LiveBrowserRealityProofArtifactProducer({
    targetUrl,
    allowedTargetHosts: ["127.0.0.1"],
    headless: true,
  });
  const service = new RealityProofAttestationService({
    targetUrl,
    allowedTargetHosts: ["127.0.0.1"],
    privateKey,
    verifierVersion: "reality-proof-integration-test/1",
    nonceStore,
    producer,
  });
  handler = new RealityProofAttestationNodeHandler(service, ACCESS_TOKEN);

  const fetchImpl: typeof fetch = async (input, init) => {
    const response = await fetch(input, init);
    const requestedUrl =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    const pathname = new URL(requestedUrl).pathname;

    if (tamperAttestation && pathname.endsWith("/attest") && response.ok) {
      const body = (await response.json()) as {
        attestation?: { signature?: string };
      };
      if (body.attestation) {
        body.attestation.signature = "intentionally-invalid-signature";
      }
      return new Response(JSON.stringify(body), {
        status: response.status,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      });
    }

    return response;
  };

  const exchange = new HttpRealityProofAttestationExchange({
    baseUrl: `http://127.0.0.1:${address.port}/__mysticos/reality-proof`,
    accessToken: ACCESS_TOKEN,
    fetchImpl,
  });
  const provider = new LiveCouncilBicanhRealityProofVerificationProvider({
    targetUrl,
    expectedFingerprint,
    attestationExchange: exchange,
    attestationPublicKey: publicKey,
  });

  return {
    targetUrl,
    verify: () => provider.verify(targetUrl),
    close: async () => {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
      nonceStore.close();
      rmSync(directory, { recursive: true, force: true });
    },
  };
}

describe("Reality Proof HTTP attestation integration", () => {
  it("captures a live Playwright page and verifies its real HTTP challenge/signature/fingerprint chain", async () => {
    const harness = await createHarness();
    try {
      const result = await harness.verify();

      expect(result?.verified).toBe(true);
      expect(result?.integrityValid).toBe(true);
      expect(result?.proofValid).toBe(true);
      expect(result?.targetUrlValid).toBe(true);
      expect(result?.fingerprint).toMatch(/^[a-f0-9]{64}$/);
      expect(result?.expectedFingerprint).toBe(result?.fingerprint);
      expect(result?.reasons).toContain(
        "REALITY_PROOF_ATTESTATION_SIGNATURE_VALID",
      );
    } finally {
      await harness.close();
    }
  }, 45_000);

  it("rejects a signature altered in transit even when the HTTP verifier responds successfully", async () => {
    const harness = await createHarness(true);
    try {
      await expect(harness.verify()).rejects.toThrow();
    } finally {
      await harness.close();
    }
  }, 45_000);
});
