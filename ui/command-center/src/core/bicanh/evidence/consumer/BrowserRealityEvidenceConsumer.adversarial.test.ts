import { describe, expect, it } from "vitest";
import { BrowserRealityEvidenceConsumer } from "./BrowserRealityEvidenceConsumer.js";
import type { RealityEvidenceAssembly } from "../assembly/RealityEvidenceAssemblyContract.js";

function createAssembly(): RealityEvidenceAssembly {
  const capturedAt = "2026-10-10T10:00:00.000Z";
  const viewport = { width: 1041, height: 477 };

  return {
    kind: "REALITY_EVIDENCE_ASSEMBLY",
    valid: true,
    interpretation: {
      kind: "SCREENSHOT_REALITY_INTERPRETATION",
      valid: true,
      imagePresent: true,
      pngSignatureValid: true,
      viewportValid: true,
      browserRealityReachable: true,
      url: "http://127.0.0.1:5173/",
      title: "command-center",
      capturedAt,
      viewport,
      observations: [],
    },
    observation: {
      kind: "MYSTIC_EYES_REALITY_OBSERVATION",
      realityState: "OBSERVED",
      confidence: "HIGH",
      source: "REAL_BROWSER_SCREENSHOT",
      url: "http://127.0.0.1:5173/",
      title: "command-center",
      capturedAt,
      viewport,
      signals: [],
    },
  };
}

describe("BrowserRealityEvidenceConsumer adversarial validation", () => {
  it("rejects a forged valid assembly with invalid interpretation", () => {
    const assembly = createAssembly();
    const forged = {
      ...assembly,
      valid: true,
      interpretation: { ...assembly.interpretation, valid: false },
    } as RealityEvidenceAssembly;

    expect(new BrowserRealityEvidenceConsumer().consume(forged).accepted).toBe(
      false,
    );
  });

  it("rejects a valid flag when reality is only partial", () => {
    const assembly = createAssembly();
    const forged = {
      ...assembly,
      valid: true,
      observation: {
        ...assembly.observation,
        realityState: "PARTIAL" as const,
        confidence: "MEDIUM" as const,
      },
    };

    expect(new BrowserRealityEvidenceConsumer().consume(forged).accepted).toBe(
      false,
    );
  });

  it("rejects mismatched interpretation and observation metadata", () => {
    const assembly = createAssembly();
    const forged = {
      ...assembly,
      valid: true,
      observation: {
        ...assembly.observation,
        url: "http://example.invalid/",
        viewport: { width: 0, height: 0 },
      },
    };

    expect(new BrowserRealityEvidenceConsumer().consume(forged).accepted).toBe(
      false,
    );
  });
});
