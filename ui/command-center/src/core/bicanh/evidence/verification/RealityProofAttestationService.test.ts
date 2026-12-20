import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";
import {
  RealityProofAttestationService,
  type RealityProofNonceStore,
} from "./RealityProofAttestationService.js";
import { createRealityProofTestScreenshot } from "./testing/createRealityProofTestScreenshot.js";

const { privateKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
  publicKeyEncoding: { type: "spki", format: "pem" },
});

const artifact: BrowserRealityProofArtifact = {
  kind: "BROWSER_REALITY_PROOF_ARTIFACT",
  version: "1.0",
  proofId: "service-test",
  valid: true,
  source: "REAL_BROWSER_SCREENSHOT",
  url: "https://mysticos.example.test/",
  title: "test",
  capturedAt: "2026-10-12T10:00:00.000Z",
  content: {
    visibleText: "test",
    headings: [],
    counts: { headings: 0, interactive: 0, totalElements: 0 },
  },
  viewport: { width: 1280, height: 720 },
  realityState: "OBSERVED",
  confidence: "HIGH",
  signals: ["REAL_SCREENSHOT_PRESENT"],
  proof: {
    screenshotPresent: true,
    pngSignatureValid: true,
    viewportValid: true,
    browserRealityReachable: true,
    evidenceAccepted: true,
  },
};

const runtimeObservation = {
  capturedAt: "2026-10-12T10:00:00.000Z",
  source: { url: artifact.url, route: "/", title: artifact.title },
  document: {
    readyState: "complete" as const,
    hasBody: true,
    bodyChildCount: 1,
  },
  runtime: { userAgent: "test-agent", online: true },
  rendering: {
    hasRenderableSurface: true,
    reality3D: {
      canvasPresent: false,
      ready: false,
      livingScenePresent: false,
    },
  },
  health: { errors: [] as string[], warnings: [] as string[] },
};

const screenshot = createRealityProofTestScreenshot({
  url: artifact.url,
  title: artifact.title,
  capturedAt: artifact.capturedAt,
  width: artifact.viewport.width,
  height: artifact.viewport.height,
});

function setup() {
  let now = Date.parse("2026-10-12T10:00:00.000Z");
  const challenges = new Map<string, number>();
  const consumed = new Set<string>();
  const pruneExpired = vi.fn(async (nowMs: number) => {
    let pruned = 0;
    for (const [nonce, expiresAt] of challenges) {
      if (expiresAt <= nowMs) {
        challenges.delete(nonce);
        consumed.delete(nonce);
        pruned += 1;
      }
    }
    return pruned;
  });
  const store: RealityProofNonceStore = {
    async issue(nonce, expiresAt) {
      if (challenges.has(nonce)) throw new Error("nonce collision");
      challenges.set(nonce, expiresAt);
    },
    async consume(nonce, nowMs) {
      const expiresAt = challenges.get(nonce);
      if (
        expiresAt === undefined ||
        expiresAt <= nowMs ||
        consumed.has(nonce)
      ) {
        return false;
      }
      consumed.add(nonce);
      return true;
    },
    pruneExpired,
  };
  const producer = {
    produceCapture: vi.fn(async () => ({
      artifact,
      screenshot,
      runtimeObservation,
    })),
  };
  const service = new RealityProofAttestationService({
    targetUrl: artifact.url,
    allowedTargetHosts: ["mysticos.example.test"],
    privateKey,
    verifierVersion: "test/1",
    nonceStore: store,
    producer,
    now: () => now,
  });
  return {
    service,
    producer,
    store,
    pruneExpired,
    setNow(value: number) {
      now = value;
    },
  };
}

describe("RealityProofAttestationService", () => {
  it("issues a high-entropy challenge and signs a matching capture", async () => {
    const { service, producer } = setup();
    const challenge = await service.issueChallenge();
    expect(challenge.kind).toBe("MYSTICOS_REALITY_PROOF_CHALLENGE");
    expect(challenge.nonce.length).toBeGreaterThanOrEqual(40);
    const result = await service.captureAndAttest(challenge.nonce);
    expect(result.artifact.url).toBe(challenge.targetUrl);
    expect(result.attestation.payload.nonce).toBe(challenge.nonce);
    expect(producer.produceCapture).toHaveBeenCalledTimes(1);
  });

  it("prunes expired challenges before issuing a new one", async () => {
    const { service, setNow, pruneExpired } = setup();
    const first = await service.issueChallenge();
    const nextNow = Date.parse(first.expiresAt) + 1;
    setNow(nextNow);

    await service.issueChallenge();

    expect(pruneExpired).toHaveBeenCalledWith(nextNow);
  });
  it("fails closed when nonce pruning fails", async () => {
    const { service, store, pruneExpired } = setup();
    const issue = vi.spyOn(store, "issue");
    pruneExpired.mockRejectedValue(new Error("nonce database unavailable"));

    await expect(service.issueChallenge()).rejects.toThrow(
      "nonce database unavailable",
    );
    expect(issue).not.toHaveBeenCalled();
  });

  it("fails closed when challenge persistence fails", async () => {
    const { service, store, pruneExpired } = setup();
    vi.spyOn(store, "issue").mockRejectedValue(
      new Error("nonce persistence unavailable"),
    );

    await expect(service.issueChallenge()).rejects.toThrow(
      "nonce persistence unavailable",
    );
    expect(pruneExpired).toHaveBeenCalledOnce();
  });

  it("does not capture evidence when nonce consumption fails", async () => {
    const { service, store, producer } = setup();
    const challenge = await service.issueChallenge();
    vi.spyOn(store, "consume").mockRejectedValue(
      new Error("nonce database unavailable"),
    );

    await expect(service.captureAndAttest(challenge.nonce)).rejects.toThrow(
      "nonce database unavailable",
    );
    expect(producer.produceCapture).not.toHaveBeenCalled();
  });

  it("canonicalizes the configured target URL in its challenge", async () => {
    const configuredService = new RealityProofAttestationService({
      targetUrl: "https://mysticos.example.test",
      allowedTargetHosts: ["mysticos.example.test"],
      privateKey,
      verifierVersion: "test/1",
      nonceStore: {
        async issue() {},
        async consume() {
          return true;
        },
      },
      producer: {
        async produceCapture() {
          return { artifact, screenshot, runtimeObservation };
        },
      },
      now: () => Date.parse("2026-10-12T10:00:00.000Z"),
    });

    const challenge = await configuredService.issueChallenge();
    expect(challenge.targetUrl).toBe("https://mysticos.example.test/");
    const result = await configuredService.captureAndAttest(challenge.nonce);
    expect(result.attestation.payload.targetUrl).toBe(challenge.targetUrl);
  });

  it("rejects replay of a consumed challenge", async () => {
    const { service, producer } = setup();
    const challenge = await service.issueChallenge();
    await service.captureAndAttest(challenge.nonce);
    await expect(service.captureAndAttest(challenge.nonce)).rejects.toThrow(
      "Reality Proof challenge is unknown, expired, or already consumed",
    );
    expect(producer.produceCapture).toHaveBeenCalledTimes(1);
  });

  it("rejects an expired challenge", async () => {
    const { service, setNow } = setup();
    const challenge = await service.issueChallenge();
    setNow(Date.parse(challenge.expiresAt) + 1);
    await expect(service.captureAndAttest(challenge.nonce)).rejects.toThrow(
      "Reality Proof challenge is unknown, expired, or already consumed",
    );
  });

  it("does not sign evidence from a different target", async () => {
    const { service } = setup();
    const challenge = await service.issueChallenge();
    const badService = new RealityProofAttestationService({
      targetUrl: artifact.url,
      allowedTargetHosts: ["mysticos.example.test"],
      privateKey,
      verifierVersion: "test/1",
      nonceStore: {
        async issue() {},
        async consume() {
          return true;
        },
      },
      producer: {
        async produceCapture() {
          return {
            artifact: { ...artifact, url: "https://attacker.example.test/" },
            screenshot,
            runtimeObservation,
          };
        },
      },
      now: () => Date.parse("2026-10-12T10:00:00.000Z"),
    });
    await expect(badService.captureAndAttest(challenge.nonce)).rejects.toThrow(
      "Reality Proof artifact target does not match configured target",
    );
    expect(service).toBeDefined();
  });

  it("rejects a target host not explicitly allowlisted", () => {
    expect(
      () =>
        new RealityProofAttestationService({
          targetUrl: "https://attacker.example.test/",
          allowedTargetHosts: ["mysticos.example.test"],
          privateKey,
          verifierVersion: "test/1",
          nonceStore: {
            async issue() {},
            async consume() {
              return true;
            },
          },
          producer: {
            async produceCapture() {
              return { artifact, screenshot, runtimeObservation };
            },
          },
        }),
    ).toThrow("Reality Proof target host is not allowlisted");
  });

  it("rejects unsafe target URL schemes and credentials", () => {
    const { service } = setup();
    expect(service).toBeDefined();
    expect(
      () =>
        new RealityProofAttestationService({
          targetUrl: "file:///etc/passwd",
          allowedTargetHosts: ["mysticos.example.test"],
          privateKey,
          verifierVersion: "test/1",
          nonceStore: {
            async issue() {},
            async consume() {
              return true;
            },
          },
          producer: {
            async produceCapture() {
              return { artifact, screenshot, runtimeObservation };
            },
          },
        }),
    ).toThrow(
      "Reality Proof target URL must be an HTTP(S) URL without credentials",
    );
    expect(
      () =>
        new RealityProofAttestationService({
          targetUrl: "https://user:pass@mysticos.example.test/",
          allowedTargetHosts: ["mysticos.example.test"],
          privateKey,
          verifierVersion: "test/1",
          nonceStore: {
            async issue() {},
            async consume() {
              return true;
            },
          },
          producer: {
            async produceCapture() {
              return { artifact, screenshot, runtimeObservation };
            },
          },
        }),
    ).toThrow(
      "Reality Proof target URL must be an HTTP(S) URL without credentials",
    );
  });
});
