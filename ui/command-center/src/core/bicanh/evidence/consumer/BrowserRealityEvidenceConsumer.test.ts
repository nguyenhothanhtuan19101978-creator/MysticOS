import { describe, expect, it } from "vitest";

import { BrowserRealityEvidenceConsumer } from "./BrowserRealityEvidenceConsumer.js";

describe("BrowserRealityEvidenceConsumer", () => {
  const consumer = new BrowserRealityEvidenceConsumer();

  it("accepts a valid observed reality evidence assembly", () => {
    const result = consumer.consume({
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
        capturedAt: "2026-08-23T10:59:55.547Z",
        viewport: {
          width: 1041,
          height: 477,
        },
        observations: [],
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
        signals: [],
      },
    });

    expect(result.kind).toBe("REALITY_EVIDENCE_RECORD");
    expect(result.accepted).toBe(true);
    expect(result.realityState).toBe("OBSERVED");
    expect(result.confidence).toBe("HIGH");
    expect(result.source).toBe("REAL_BROWSER_SCREENSHOT");
  });

  it("preserves partial evidence without promoting it to accepted", () => {
    const result = consumer.consume({
      kind: "REALITY_EVIDENCE_ASSEMBLY",
      valid: false,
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

    expect(result.kind).toBe("REALITY_EVIDENCE_RECORD");
    expect(result.accepted).toBe(false);
    expect(result.realityState).toBe("PARTIAL");
    expect(result.confidence).toBe("MEDIUM");
  });

  it("preserves unavailable evidence without accepting it", () => {
    const result = consumer.consume({
      kind: "REALITY_EVIDENCE_ASSEMBLY",
      valid: false,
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

    expect(result.kind).toBe("REALITY_EVIDENCE_RECORD");
    expect(result.accepted).toBe(false);
    expect(result.realityState).toBe("UNAVAILABLE");
    expect(result.confidence).toBe("LOW");
  });
});
