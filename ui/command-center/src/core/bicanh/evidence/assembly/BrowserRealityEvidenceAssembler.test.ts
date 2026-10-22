import { describe, expect, it } from "vitest";

import { BrowserRealityEvidenceAssembler } from "./BrowserRealityEvidenceAssembler.js";

describe("BrowserRealityEvidenceAssembler", () => {
  const assembler = new BrowserRealityEvidenceAssembler();

  it("assembles valid real browser evidence", () => {
    const result = assembler.assemble({
      interpretation: {
        kind: "SCREENSHOT_REALITY_INTERPRETATION",
        valid: true,
        imagePresent: true,
        pngSignatureValid: true,
        viewportValid: true,
        browserRealityReachable: true,
        url: "http://127.0.0.1:5173/",
        title: "command-center",
        capturedAt: "2026-08-23T10:59:55.547Z",
        viewport: {
          width: 1041,
          height: 477,
        },
        observations: [
          "REAL_SCREENSHOT_PRESENT",
          "PNG_SIGNATURE_VALID",
          "REAL_VIEWPORT_VALID",
          "BROWSER_REALITY_REACHABLE",
        ],
      },
      observation: {
        kind: "MYSTIC_EYES_REALITY_OBSERVATION",
        realityState: "OBSERVED",
        confidence: "HIGH",
        source: "REAL_BROWSER_SCREENSHOT",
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
      },
    });

    expect(result.kind).toBe("REALITY_EVIDENCE_ASSEMBLY");
    expect(result.valid).toBe(true);
    expect(result.interpretation.valid).toBe(true);
    expect(result.observation.realityState).toBe("OBSERVED");
    expect(result.observation.confidence).toBe("HIGH");
  });

  it("rejects partial reality evidence", () => {
    const result = assembler.assemble({
      interpretation: {
        kind: "SCREENSHOT_REALITY_INTERPRETATION",
        valid: false,
        imagePresent: true,
        pngSignatureValid: true,
        viewportValid: false,
        browserRealityReachable: true,
        url: "http://127.0.0.1:5173/",
        title: "command-center",
        capturedAt: "2026-08-23T10:59:55.547Z",
        viewport: {
          width: 0,
          height: 0,
        },
        observations: [],
      },
      observation: {
        kind: "MYSTIC_EYES_REALITY_OBSERVATION",
        realityState: "PARTIAL",
        confidence: "MEDIUM",
        source: "REAL_BROWSER_SCREENSHOT",
        url: "http://127.0.0.1:5173/",
        title: "command-center",
        capturedAt: "2026-08-23T10:59:55.547Z",
        viewport: {
          width: 0,
          height: 0,
        },
        signals: [],
      },
    });

    expect(result.kind).toBe("REALITY_EVIDENCE_ASSEMBLY");
    expect(result.valid).toBe(false);
  });

  it("rejects unavailable reality evidence", () => {
    const result = assembler.assemble({
      interpretation: {
        kind: "SCREENSHOT_REALITY_INTERPRETATION",
        valid: false,
        imagePresent: false,
        pngSignatureValid: false,
        viewportValid: false,
        browserRealityReachable: false,
        url: "chrome-error://chromewebdata/",
        title: "localhost",
        capturedAt: "2026-08-23T10:32:34.106Z",
        viewport: {
          width: 0,
          height: 0,
        },
        observations: [],
      },
      observation: {
        kind: "MYSTIC_EYES_REALITY_OBSERVATION",
        realityState: "UNAVAILABLE",
        confidence: "LOW",
        source: "REAL_BROWSER_SCREENSHOT",
        url: "chrome-error://chromewebdata/",
        title: "localhost",
        capturedAt: "2026-08-23T10:32:34.106Z",
        viewport: {
          width: 0,
          height: 0,
        },
        signals: [],
      },
    });

    expect(result.kind).toBe("REALITY_EVIDENCE_ASSEMBLY");
    expect(result.valid).toBe(false);
  });
});
