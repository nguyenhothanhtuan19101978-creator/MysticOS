import { describe, expect, it } from "vitest";

import { DefaultBrowserRealityProofArtifactBuilder } from "./BrowserRealityProofArtifactBuilder.js";

import { createBrowserRealityProofArtifactFixture } from "./testing/createBrowserRealityProofArtifactFixture.js";

describe("DefaultBrowserRealityProofArtifactBuilder", () => {
  it("builds a valid durable browser reality proof artifact", () => {
    const builder = new DefaultBrowserRealityProofArtifactBuilder();

    const artifact = builder.build(
      createBrowserRealityProofArtifactFixture({
        proofId: "MCK-BI-CANH-EVIDENCE-005",
        url: "http://127.0.0.1:5173/",
        title: "command-center",
        capturedAt: "2026-08-23T10:59:55.547Z",
        viewport: {
          width: 1041,
          height: 477,
        },
        signals: [
          "REAL_SCREENSHOT_PRESENT",
          "PNG_SIGNATURE_VALID",
          "REAL_VIEWPORT_VALID",
          "BROWSER_REALITY_REACHABLE",
        ],
        screenshotPresent: true,
        pngSignatureValid: true,
        viewportValid: true,
        browserRealityReachable: true,
        evidenceAccepted: true,
      }),
    );

    expect(artifact.kind).toBe("BROWSER_REALITY_PROOF_ARTIFACT");

    expect(artifact.valid).toBe(true);
    expect(artifact.realityState).toBe("OBSERVED");
    expect(artifact.confidence).toBe("HIGH");
    expect(artifact.proof.evidenceAccepted).toBe(true);
  });

  it("does not mark invalid evidence as a valid proof artifact", () => {
    const builder = new DefaultBrowserRealityProofArtifactBuilder();

    const artifact = builder.build(
      createBrowserRealityProofArtifactFixture({
        proofId: "MCK-BI-CANH-EVIDENCE-005-INVALID",
        url: "chrome-error://chromewebdata/",
        title: "localhost",
        capturedAt: "2026-08-23T10:32:34.106Z",
        viewport: {
          width: 0,
          height: 0,
        },
        signals: [
          "REAL_SCREENSHOT_PRESENT",
          "PNG_SIGNATURE_VALID",
          "REAL_VIEWPORT_INVALID",
          "BROWSER_REALITY_UNREACHABLE",
        ],
        screenshotPresent: true,
        pngSignatureValid: true,
        viewportValid: false,
        browserRealityReachable: false,
        evidenceAccepted: false,
      }),
    );

    expect(artifact.valid).toBe(false);
    expect(artifact.proof.evidenceAccepted).toBe(false);
  });

  it("preserves the original browser evidence metadata", () => {
    const builder = new DefaultBrowserRealityProofArtifactBuilder();

    const artifact = builder.build(
      createBrowserRealityProofArtifactFixture({
        proofId: "MCK-BI-CANH-EVIDENCE-005-METADATA",
        url: "http://127.0.0.1:5173/",
        title: "command-center",
        capturedAt: "2026-08-23T10:59:55.547Z",
        viewport: {
          width: 1041,
          height: 477,
        },
        signals: ["BROWSER_REALITY_REACHABLE"],
        screenshotPresent: true,
        pngSignatureValid: true,
        viewportValid: true,
        browserRealityReachable: true,
        evidenceAccepted: true,
      }),
    );

    expect(artifact.proofId).toBe("MCK-BI-CANH-EVIDENCE-005-METADATA");

    expect(artifact.url).toBe("http://127.0.0.1:5173/");

    expect(artifact.viewport).toEqual({
      width: 1041,
      height: 477,
    });
  });
});
