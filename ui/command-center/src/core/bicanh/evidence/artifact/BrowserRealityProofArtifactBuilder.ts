import type {
  BrowserRealityProofArtifact,
  BrowserRealityProofArtifactBuilder,
} from "./BrowserRealityProofArtifactContract.js";
export class DefaultBrowserRealityProofArtifactBuilder
  implements BrowserRealityProofArtifactBuilder
{
  build(
    input: Parameters<BrowserRealityProofArtifactBuilder["build"]>[0],
  ): BrowserRealityProofArtifact {
    const valid =
      input.screenshotPresent &&
      input.pngSignatureValid &&
      input.viewportValid &&
      input.browserRealityReachable &&
      input.evidenceAccepted;

    return {
      kind: "BROWSER_REALITY_PROOF_ARTIFACT",
      version: "1.0",
      proofId: input.proofId,
      valid,

      source: "REAL_BROWSER_SCREENSHOT",

      url: input.url,
      title: input.title,
      capturedAt: input.capturedAt,
      content: input.content,
      viewport: input.viewport,

      realityState: "OBSERVED",
      confidence: "HIGH",

      signals: input.signals,

      proof: {
        screenshotPresent: input.screenshotPresent,
        pngSignatureValid: input.pngSignatureValid,
        viewportValid: input.viewportValid,
        browserRealityReachable:
          input.browserRealityReachable,
        evidenceAccepted: input.evidenceAccepted,
      },
    };
  }
}