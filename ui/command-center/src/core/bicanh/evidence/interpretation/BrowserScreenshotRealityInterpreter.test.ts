import { describe, expect, it } from "vitest";

import { BrowserScreenshotRealityInterpreter } from "./BrowserScreenshotRealityInterpreter.js";

describe("BrowserScreenshotRealityInterpreter", () => {
  const interpreter = new BrowserScreenshotRealityInterpreter();

  it("accepts a real PNG screenshot with a valid browser viewport", () => {
    const pngSignature = Buffer.from([
      137, 80, 78, 71, 13, 10, 26, 10,
    ]);

    const imageData =
      `data:image/png;base64,${pngSignature.toString("base64")}`;

    const result = interpreter.interpret({
      imageData,
      mimeType: "image/png",
      url: "http://127.0.0.1:5173/",
      title: "command-center",
      capturedAt: "2026-08-23T10:59:55.547Z",
      viewport: {
        width: 1041,
        height: 477,
      },
    });

    expect(result.kind).toBe(
      "SCREENSHOT_REALITY_INTERPRETATION",
    );
    expect(result.valid).toBe(true);
    expect(result.imagePresent).toBe(true);
    expect(result.pngSignatureValid).toBe(true);
    expect(result.viewportValid).toBe(true);
    expect(result.browserRealityReachable).toBe(true);
    expect(result.observations).toContain(
      "REAL_SCREENSHOT_PRESENT",
    );
  });

  it("rejects a zero viewport", () => {
    const pngSignature = Buffer.from([
      137, 80, 78, 71, 13, 10, 26, 10,
    ]);

    const result = interpreter.interpret({
      imageData:
        `data:image/png;base64,${pngSignature.toString("base64")}`,
      mimeType: "image/png",
      url: "http://127.0.0.1:5173/",
      title: "command-center",
      capturedAt: "2026-08-23T10:59:55.547Z",
      viewport: {
        width: 0,
        height: 0,
      },
    });

    expect(result.valid).toBe(false);
    expect(result.viewportValid).toBe(false);
    expect(result.observations).toContain(
      "REAL_VIEWPORT_INVALID",
    );
  });

  it("rejects a missing screenshot", () => {
    const result = interpreter.interpret({
      imageData: "",
      mimeType: "image/png",
      url: "http://127.0.0.1:5173/",
      title: "command-center",
      capturedAt: "2026-08-23T10:59:55.547Z",
      viewport: {
        width: 1041,
        height: 477,
      },
    });

    expect(result.valid).toBe(false);
    expect(result.imagePresent).toBe(false);
    expect(result.pngSignatureValid).toBe(false);
  });
});