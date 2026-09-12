import { describe, expect, it } from "vitest";

import {
  LiveBrowserRealityProofArtifactProducer,
} from "./BrowserRealityProofArtifactProducer";

describe("LiveBrowserRealityProofArtifactProducer", () => {
  it("produces a browser reality proof artifact from the real browser", async () => {
    const producer =
      new LiveBrowserRealityProofArtifactProducer();

    const artifact =
      await producer.produce();

    expect(artifact.kind).toBe(
      "BROWSER_REALITY_PROOF_ARTIFACT",
    );

    expect(artifact.version).toBe("1.0");

    expect(artifact.valid).toBe(true);

    expect(artifact.source).toBe(
      "REAL_BROWSER_SCREENSHOT",
    );

    expect(artifact.url).toMatch(/^https?:\/\//);

    expect(artifact.title).toBeTruthy();

    expect(artifact.viewport.width).toBeGreaterThan(0);
    expect(artifact.viewport.height).toBeGreaterThan(0);

    expect(artifact.realityState).toBe("OBSERVED");
    expect(artifact.confidence).toBe("HIGH");

    expect(
      artifact.proof.screenshotPresent,
    ).toBe(true);

    expect(
      artifact.proof.pngSignatureValid,
    ).toBe(true);

    expect(
      artifact.proof.viewportValid,
    ).toBe(true);

    expect(
      artifact.proof.browserRealityReachable,
    ).toBe(true);

    expect(
      artifact.proof.evidenceAccepted,
    ).toBe(true);
  }, 15000);
});