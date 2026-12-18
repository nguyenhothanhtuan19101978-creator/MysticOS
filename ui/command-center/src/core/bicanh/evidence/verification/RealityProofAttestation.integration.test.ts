import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { LiveBrowserRealityProofArtifactProducer } from "../artifact/BrowserRealityProofArtifactProducer.js";
import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";
import { Sha256BrowserRealityProofTargetFingerprint } from "../fingerprint/Sha256BrowserRealityProofTargetFingerprint.js";
import { CouncilBicanhRealityAssessmentInvocation } from "../../consultation/evidence/CouncilBicanhRealityAssessmentInvocation.js";
import type { CouncilBicanhEvidenceBundle } from "../bundle/CouncilBicanhEvidenceBundleContract.js";
import { createTestSecurityContext } from "../../../security/context/__tests__/createTestSecurityContext.js";
import type { RealityInspectionReport } from "../../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport.js";
import { HttpRealityProofAttestationExchange } from "./HttpRealityProofAttestationExchange.js";
import { LiveCouncilBicanhRealityProofVerificationProvider } from "./LiveCouncilBicanhRealityProofVerificationProvider.js";
import { RealityProofAttestationNodeHandler } from "./RealityProofAttestationNodeHandler.js";
import { RealityProofAttestationService } from "./RealityProofAttestationService.js";
import { SqliteRealityProofNonceStore } from "./SqliteRealityProofNonceStore.js";
import { createRealityProofTestScreenshot } from "./testing/createRealityProofTestScreenshot.js";

const ACCESS_TOKEN = "reality-proof-integration-test-token-48chars";
const SIGNATURE_REASON = "REALITY_PROOF_ATTESTATION_SIGNATURE_VALID";

interface Harness {
  readonly targetUrl: string;
  readonly verify: () => Promise<
    Awaited<
      ReturnType<LiveCouncilBicanhRealityProofVerificationProvider["verify"]>
    >
  >;
  readonly assessInCouncil: () => Promise<{
    readonly assessment: string;
    readonly verification: Awaited<
      ReturnType<LiveCouncilBicanhRealityProofVerificationProvider["verify"]>
    > | null;
  }>;
  readonly close: () => Promise<void>;
}

function baselineArtifact(targetUrl: string): BrowserRealityProofArtifact {
  // Static, predeclared test baseline. It is not derived from the capture
  // being verified. Volatile proofId/capturedAt are excluded by V1 normalization.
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

function observableCouncilBundle(
  targetUrl: string,
  fingerprint: string,
): CouncilBicanhEvidenceBundle {
  // Downstream evidence is a deterministic fixture. Council must independently
  // re-verify the supplied resource through the live provider before OBSERVED.
  return {
    kind: "COUNCIL_BICANH_EVIDENCE_BUNDLE",
    checkpoint: "REALITY-PROOF-LIVE-ATTESTATION-INTEGRATION",
    resource: targetUrl,
    available: true,
    capturedAt: new Date().toISOString(),
    content: { available: true } as CouncilBicanhEvidenceBundle["content"],
    runtime: {
      available: true,
      capability: "browser-runtime",
      retrievedAt: new Date().toISOString(),
      capturedAt: new Date().toISOString(),
      source: {
        url: targetUrl,
        route: "/",
        title: "Reality Proof integration target",
      },
      document: { readyState: "complete", hasBody: true, bodyChildCount: 1 },
      runtime: { userAgent: "integration-test", online: true },
      rendering: {
        hasRenderableSurface: true,
        reality3D: {
          canvasPresent: false,
          ready: false,
          livingScenePresent: false,
        },
      },
      health: { errors: [], warnings: [] },
    } as CouncilBicanhEvidenceBundle["runtime"],
    fileEvidence: {
      available: true,
      evidence: { content: "integration test evidence" },
    } as CouncilBicanhEvidenceBundle["fileEvidence"],
    realityProofVerification: {
      kind: "DURABLE_REALITY_PROOF_VERIFICATION",
      verified: true,
      integrityValid: true,
      proofValid: true,
      targetUrlValid: true,
      fingerprint,
      expectedFingerprint: fingerprint,
      verifiedAt: new Date().toISOString(),
      reasons: [SIGNATURE_REASON],
    },
    manifest: {
      kind: "COUNCIL_BICANH_EVIDENCE_MANIFEST",
      checkpoint: "REALITY-PROOF-LIVE-ATTESTATION-INTEGRATION",
      capturedAt: new Date().toISOString(),
      sources: ["BICANH_CONTENT", "BICANH_RUNTIME", "BICANH_FILE_EVIDENCE"],
      capabilities: ["GET_CONTENT", "GET_RUNTIME", "GET_FILE_EVIDENCE"],
      complete: true,
    },
  };
}

function passingRealityInspection(): RealityInspectionReport {
  return {
    status: "PASS",
    observations: [
      { visible: true, mounted: true, responsive: true, issues: [] },
    ],
  } as RealityInspectionReport;
}

async function createHarness(
  tamper: "signature" | "screenshot" | "runtime" | null = null,
): Promise<Harness> {
  const directory = mkdtempSync(join(tmpdir(), "mysticos-reality-proof-http-"));
  const databasePath = join(directory, "nonces.sqlite");
  const nonceStore = new SqliteRealityProofNonceStore(databasePath);
  const { privateKey, publicKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });

  const handlerState: { current?: RealityProofAttestationNodeHandler } = {};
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
    if (pathname !== prefix + "/challenge" && pathname !== prefix + "/attest") {
      res.writeHead(404, { "Cache-Control": "no-store" });
      res.end("Not Found");
      return;
    }

    const handler = handlerState.current;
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
    verifierVersion: "reality-proof-integration-test/2",
    nonceStore,
    producer,
  });
  handlerState.current = new RealityProofAttestationNodeHandler(
    service,
    ACCESS_TOKEN,
  );

  const fetchImpl: typeof fetch = async (input, init) => {
    const response = await fetch(input, init);
    const requestedUrl =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    const pathname = new URL(requestedUrl).pathname;

    if (tamper && pathname.endsWith("/attest") && response.ok) {
      const body = (await response.json()) as {
        attestation?: { signature?: string };
        runtimeObservation?: { runtime?: { userAgent?: string } };
        screenshot?: {
          imageData?: string;
          url?: string;
          title?: string;
          capturedAt?: string;
          viewport?: { width?: number; height?: number };
        };
      };
      if (tamper === "signature" && body.attestation) {
        body.attestation.signature = "intentionally-invalid-signature";
      }
      if (tamper === "runtime" && body.runtimeObservation?.runtime) {
        body.runtimeObservation.runtime.userAgent =
          "tampered-runtime-observation";
      }
      if (tamper === "screenshot" && body.screenshot) {
        body.screenshot.imageData = createRealityProofTestScreenshot({
          url: body.screenshot.url ?? "",
          title: body.screenshot.title ?? "",
          capturedAt: body.screenshot.capturedAt ?? "",
          width: body.screenshot.viewport?.width ?? 1280,
          height: body.screenshot.viewport?.height ?? 720,
          colorType: 6,
        }).imageData;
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
  const liveProvider = new LiveCouncilBicanhRealityProofVerificationProvider({
    targetUrl,
    expectedFingerprint,
    attestationExchange: exchange,
    attestationPublicKey: publicKey,
  });

  let latestVerification: Awaited<
    ReturnType<LiveCouncilBicanhRealityProofVerificationProvider["verify"]>
  > | null = null;
  const councilProvider = {
    async verify() {
      latestVerification = await liveProvider.verify();
      return latestVerification;
    },
  };

  return {
    targetUrl,
    verify: () => liveProvider.verify(targetUrl),
    assessInCouncil: async () => {
      const assessment = await new CouncilBicanhRealityAssessmentInvocation(
        councilProvider,
      ).invoke({
        requester: "REALITY-PROOF-INTEGRATION-TEST",
        checkpoint: "REALITY-PROOF-LIVE-ATTESTATION-INTEGRATION",
        resource: targetUrl,
        evidenceBundle: observableCouncilBundle(targetUrl, expectedFingerprint),
        realityInspection: passingRealityInspection(),
        securityContext: createTestSecurityContext(),
      });

      return {
        assessment: assessment.assessment,
        verification: latestVerification,
      };
    },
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
  it("requires a real Playwright capture and cryptographic attestation before Council can assess OBSERVED", async () => {
    const harness = await createHarness();
    try {
      const result = await harness.assessInCouncil();
      const verification = result.verification;

      expect(result.assessment).toBe("OBSERVED");
      expect(verification?.verified).toBe(true);
      expect(verification?.integrityValid).toBe(true);
      expect(verification?.proofValid).toBe(true);
      expect(verification?.targetUrlValid).toBe(true);
      expect(verification?.fingerprint).toMatch(/^[a-f0-9]{64}$/);
      expect(verification?.expectedFingerprint).toBe(verification?.fingerprint);
      expect(verification?.reasons).toContain(SIGNATURE_REASON);
    } finally {
      await harness.close();
    }
  }, 45_000);

  it("rejects a signature altered in transit even when the HTTP verifier responds successfully", async () => {
    const harness = await createHarness("signature");
    try {
      await expect(harness.verify()).rejects.toThrow();
    } finally {
      await harness.close();
    }
  }, 45_000);

  it("rejects screenshot bytes altered in transit after a successful verifier response", async () => {
    const harness = await createHarness("screenshot");
    try {
      await expect(harness.verify()).rejects.toThrow(
        "Reality Proof screenshot digest mismatch",
      );
    } finally {
      await harness.close();
    }
  }, 45_000);

  it("rejects runtime observations altered in transit after a successful verifier response", async () => {
    const harness = await createHarness("runtime");
    try {
      await expect(harness.verify()).rejects.toThrow(
        "Reality Proof runtime observation digest mismatch",
      );
    } finally {
      await harness.close();
    }
  }, 45_000);

  it("keeps concurrent capture responses bound to their own screenshots", async () => {
    const harness = await createHarness();
    try {
      const results = await Promise.all([harness.verify(), harness.verify()]);
      expect(results).toHaveLength(2);
      expect(results.every((result) => result?.verified === true)).toBe(true);
    } finally {
      await harness.close();
    }
  }, 90_000);
});
