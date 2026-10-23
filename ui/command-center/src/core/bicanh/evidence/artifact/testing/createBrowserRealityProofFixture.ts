import type {
  BrowserRealityProofArtifactInput,
} from "../BrowserRealityProofArtifactContract.js";

export function createBrowserRealityProofArtifactFixture(
  overrides: Partial<BrowserRealityProofArtifactInput> = {},
): BrowserRealityProofArtifactInput {
  return {
    proofId: "MCK-BI-CANH-EVIDENCE-FIXTURE",
    url: "http://127.0.0.1:5173/",
    title: "command-center",
    capturedAt: "2026-08-23T10:59:55.547Z",
    viewport: {
      width: 1041,
      height: 477,
    },
    content: {
      visibleText: "MysticOS command-center",
      headings: ["Command Center"],
      counts: {
        headings: 1,
        interactive: 0,
        totalElements: 1,
      },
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
    ...overrides,
  };
}