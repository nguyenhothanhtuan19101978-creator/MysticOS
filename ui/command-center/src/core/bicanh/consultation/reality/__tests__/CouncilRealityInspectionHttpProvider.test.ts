import { describe, expect, it, vi } from "vitest";

import type { BrowserRealityProofArtifact } from "../../../evidence/artifact/BrowserRealityProofArtifactContract";

import { CouncilRealityInspectionHttpProvider } from "../CouncilRealityInspectionHttpProvider";

describe("Council reality inspection HTTP provider", () => {
  it("requests reality inspection from the Node boundary", async () => {
    const artifact: BrowserRealityProofArtifact = {
      kind: "BROWSER_REALITY_PROOF_ARTIFACT",
      version: "1.0",
      proofId: "HTTP-BOUNDARY-TEST",
      valid: true,
      source: "REAL_BROWSER_SCREENSHOT",
      url: "http://localhost:5173/",
      title: "command-center",
      capturedAt: "2026-09-17T00:00:00.000Z",
      content: {
        visibleText: "MysticOS",
        headings: [],
        counts: {
          headings: 0,
          interactive: 0,
          totalElements: 0,
        },
      },
      viewport: {
        width: 1280,
        height: 720,
      },
      realityState: "OBSERVED",
      confidence: "HIGH",
      signals: [],
      proof: {
        screenshotPresent: true,
        pngSignatureValid: true,
        viewportValid: true,
        browserRealityReachable: true,
        evidenceAccepted: true,
      },
    };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(artifact), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
        },
      }),
    );

    const provider = new CouncilRealityInspectionHttpProvider();

    const result = await provider.inspect();

    expect(result).toEqual(artifact);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:5173/__mysticos/council/reality-inspection",
      expect.objectContaining({
        method: "POST",
      }),
    );

    fetchMock.mockRestore();
  });
  it("forwards operation identity and accepts the durable idempotency acknowledgement", async () => {
    const operationId = "a".repeat(64);
    const artifact: BrowserRealityProofArtifact = {
      kind: "BROWSER_REALITY_PROOF_ARTIFACT",
      version: "1.0",
      proofId: "HTTP-OPERATION-ID-TEST",
      valid: true,
      source: "REAL_BROWSER_SCREENSHOT",
      url: "http://localhost:5173/",
      title: "command-center",
      capturedAt: "2026-09-17T00:00:00.000Z",
      content: {
        visibleText: "MysticOS",
        headings: [],
        counts: { headings: 0, interactive: 0, totalElements: 0 },
      },
      viewport: { width: 1280, height: 720 },
      realityState: "OBSERVED",
      confidence: "HIGH",
      signals: [],
      proof: {
        screenshotPresent: true,
        pngSignatureValid: true,
        viewportValid: true,
        browserRealityReachable: true,
        evidenceAccepted: true,
      },
    };
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(artifact), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "X-Council-Operation-Id": operationId,
          "X-Council-Operation-Mode": "DURABLE_IDEMPOTENT",
          "X-Council-Operation-Replayed": "true",
        },
      }),
    );

    const provider = new CouncilRealityInspectionHttpProvider();
    await expect(provider.inspect(operationId)).resolves.toEqual(artifact);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:5173/__mysticos/council/reality-inspection",
      expect.objectContaining({
        headers: expect.objectContaining({
          "X-Council-Operation-Id": operationId,
        }),
      }),
    );
    fetchMock.mockRestore();
  });

  it("rejects an at-least-once response for a continuation operation", async () => {
    const operationId = "d".repeat(64);
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("{}", {
        status: 200,
        headers: {
          "X-Council-Operation-Id": operationId,
          "X-Council-Operation-Mode": "AT_LEAST_ONCE",
          "X-Council-Operation-Replayed": "false",
        },
      }),
    );

    const provider = new CouncilRealityInspectionHttpProvider();
    await expect(provider.inspect(operationId)).rejects.toThrow(
      "Council Reality Inspection HTTP provider unavailable and fallback is disabled.",
    );
  });

  it("rejects a mismatched operation identity acknowledgement", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("{}", {
        status: 200,
        headers: {
          "X-Council-Operation-Id": "b".repeat(64),
          "X-Council-Operation-Mode": "AT_LEAST_ONCE",
        },
      }),
    );
    const provider = new CouncilRealityInspectionHttpProvider();
    await expect(provider.inspect("a".repeat(64))).rejects.toThrow(
      "Council Reality Inspection HTTP provider unavailable and fallback is disabled.",
    );
    fetchMock.mockRestore();
  });

  it("fails closed when Reality Inspection HTTP is unavailable", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("ECONNREFUSED"));

    const provider = new CouncilRealityInspectionHttpProvider();

    await expect(provider.inspect()).rejects.toThrow(
      "Council Reality Inspection HTTP provider unavailable and fallback is disabled.",
    );
  });
  it("rejects synthetic evidence returned by an HTTP 200 response", async () => {
    const syntheticArtifact = {
      kind: "BROWSER_REALITY_PROOF_ARTIFACT",
      version: "1.0",
      proofId: "COUNCIL_REALITY_HTTP_FALLBACK_001",
      valid: true,
      source: "REAL_BROWSER_SCREENSHOT",
      url: "evidence://council/reality",
      title: "Synthetic",
      capturedAt: new Date().toISOString(),
      content: {
        visibleText: "synthetic",
        headings: [],
        counts: { headings: 0, interactive: 0, totalElements: 0 },
      },
      viewport: { width: 1280, height: 720 },
      realityState: "OBSERVED",
      confidence: "HIGH",
      signals: ["REALITY_INSPECTION_FALLBACK"],
      proof: {
        screenshotPresent: true,
        pngSignatureValid: true,
        viewportValid: true,
        browserRealityReachable: true,
        evidenceAccepted: true,
      },
    };

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(syntheticArtifact), { status: 200 }),
    );

    const provider = new CouncilRealityInspectionHttpProvider();

    await expect(provider.inspect()).rejects.toThrow(
      "Council Reality Inspection HTTP provider unavailable and fallback is disabled.",
    );
  });

  it("rejects HTTP 200 artifacts with failed proof flags", async () => {
    const failedArtifact: BrowserRealityProofArtifact = {
      kind: "BROWSER_REALITY_PROOF_ARTIFACT",
      version: "1.0",
      proofId: "HTTP-FAILED-PROOF",
      valid: true,
      source: "REAL_BROWSER_SCREENSHOT",
      url: "http://localhost:5173/",
      title: "command-center",
      capturedAt: "2026-09-17T00:00:00.000Z",
      content: {
        visibleText: "MysticOS",
        headings: [],
        counts: { headings: 0, interactive: 0, totalElements: 0 },
      },
      viewport: { width: 1280, height: 720 },
      realityState: "OBSERVED",
      confidence: "HIGH",
      signals: [],
      proof: {
        screenshotPresent: true,
        pngSignatureValid: false,
        viewportValid: true,
        browserRealityReachable: true,
        evidenceAccepted: true,
      },
    };

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(failedArtifact), { status: 200 }),
    );

    const provider = new CouncilRealityInspectionHttpProvider();
    await expect(provider.inspect()).rejects.toThrow(
      "Council Reality Inspection HTTP provider unavailable and fallback is disabled.",
    );
  });

  it("requires an explicit endpoint and forbids fallback in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    try {
      expect(() => new CouncilRealityInspectionHttpProvider()).toThrow(
        "Council Reality Inspection base URL must be explicitly configured in production.",
      );
      expect(
        () =>
          new CouncilRealityInspectionHttpProvider({
            baseUrl: "https://reality-verifier.example.invalid",
            allowFallback: true,
          }),
      ).toThrow(
        "Council Reality Inspection fallback is forbidden in production.",
      );
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
