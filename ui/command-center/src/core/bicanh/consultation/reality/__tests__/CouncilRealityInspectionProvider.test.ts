import { describe, expect, it } from "vitest";

import type {
  BrowserRealityProofArtifact,
} from "../../../evidence/artifact/BrowserRealityProofArtifactContract";

import type {
  CouncilRealityInspectionProvider,
} from "../CouncilRealityInspectionProvider";

describe("Council reality inspection provider boundary", () => {
  it("accepts a browser-safe reality inspection provider", async () => {
    const artifact = {
      kind: "BROWSER_REALITY_PROOF_ARTIFACT",
      version: "1.0",
      proofId: "BOUNDARY-TEST",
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
    } satisfies BrowserRealityProofArtifact;

    const provider: CouncilRealityInspectionProvider = {
      async inspect() {
        return artifact;
      },
    };

    const result = await provider.inspect();

    expect(result.kind).toBe(
      "BROWSER_REALITY_PROOF_ARTIFACT",
    );

    expect(result.valid).toBe(true);
  });
});