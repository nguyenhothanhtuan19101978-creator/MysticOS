import { describe, expect, it } from "vitest";
import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";
import { Sha256BrowserRealityProofTargetFingerprint } from "./Sha256BrowserRealityProofTargetFingerprint.js";

function artifact(
  overrides: Partial<BrowserRealityProofArtifact> = {},
): BrowserRealityProofArtifact {
  return {
    kind: "BROWSER_REALITY_PROOF_ARTIFACT",
    version: "1.0",
    proofId: "capture-001",
    valid: true,
    source: "REAL_BROWSER_SCREENSHOT",
    url: "http://127.0.0.1:5173/",
    title: "MysticOS test target",
    capturedAt: "2026-10-12T10:00:00.000Z",
    content: {
      visibleText: "MysticOS test target",
      headings: ["MysticOS"],
      counts: { headings: 1, interactive: 2, totalElements: 3 },
    },
    viewport: { width: 1280, height: 720 },
    realityState: "OBSERVED",
    confidence: "HIGH",
    signals: ["REAL_SCREENSHOT_PRESENT", "PNG_SIGNATURE_VALID"],
    proof: {
      screenshotPresent: true,
      pngSignatureValid: true,
      viewportValid: true,
      browserRealityReachable: true,
      evidenceAccepted: true,
    },
    ...overrides,
  };
}

describe("Sha256BrowserRealityProofTargetFingerprint", () => {
  it("is stable across per-capture proof IDs and timestamps", () => {
    const authority = new Sha256BrowserRealityProofTargetFingerprint();
    const first = artifact();
    const second = artifact({
      proofId: "capture-002",
      capturedAt: "2026-10-12T10:01:00.000Z",
    });

    expect(authority.fingerprint(first).fingerprint).toBe(
      authority.fingerprint(second).fingerprint,
    );
  });

  it("changes when approved target content changes", () => {
    const authority = new Sha256BrowserRealityProofTargetFingerprint();
    const original = artifact();
    const changed = artifact({
      content: {
        ...original.content,
        visibleText: "unexpected target content",
      },
    });

    expect(authority.fingerprint(original).fingerprint).not.toBe(
      authority.fingerprint(changed).fingerprint,
    );
  });

  it("canonicalizes nested object key order", () => {
    const authority = new Sha256BrowserRealityProofTargetFingerprint();
    const first = artifact();
    const second = artifact({
      content: {
        counts: { totalElements: 3, interactive: 2, headings: 1 },
        headings: ["MysticOS"],
        visibleText: "MysticOS test target",
      },
      viewport: { height: 720, width: 1280 },
    });

    expect(authority.fingerprint(first).fingerprint).toBe(
      authority.fingerprint(second).fingerprint,
    );
  });
});
