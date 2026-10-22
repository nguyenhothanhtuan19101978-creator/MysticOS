import { describe, expect, it } from "vitest";

import { BrowserScreenshotRealityObserver } from "./BrowserScreenshotRealityObserver.js";

describe("BrowserScreenshotRealityObserver", () => {
  const observer = new BrowserScreenshotRealityObserver();

  it("reports OBSERVED with HIGH confidence when all reality signals are valid", () => {
    const result = observer.observe({
      interpretation: {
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
    });

    expect(result.kind).toBe("MYSTIC_EYES_REALITY_OBSERVATION");
    expect(result.realityState).toBe("OBSERVED");
    expect(result.confidence).toBe("HIGH");
    expect(result.source).toBe("REAL_BROWSER_SCREENSHOT");
    expect(result.url).toBe("http://127.0.0.1:5173/");
    expect(result.title).toBe("command-center");
    expect(result.viewport).toEqual({
      width: 1041,
      height: 477,
    });
  });

  it("reports PARTIAL with MEDIUM confidence when only some signals are valid", () => {
    const result = observer.observe({
      interpretation: {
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
        observations: [
          "REAL_SCREENSHOT_PRESENT",
          "PNG_SIGNATURE_VALID",
          "REAL_VIEWPORT_INVALID",
          "BROWSER_REALITY_REACHABLE",
        ],
      },
    });

    expect(result.realityState).toBe("PARTIAL");
    expect(result.confidence).toBe("MEDIUM");
  });

  it("reports UNAVAILABLE with LOW confidence when no reality signal is valid", () => {
    const result = observer.observe({
      interpretation: {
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
        observations: [
          "REAL_SCREENSHOT_MISSING",
          "PNG_SIGNATURE_INVALID",
          "REAL_VIEWPORT_INVALID",
          "BROWSER_REALITY_UNREACHABLE",
        ],
      },
    });

    expect(result.realityState).toBe("UNAVAILABLE");
    expect(result.confidence).toBe("LOW");
  });
});
