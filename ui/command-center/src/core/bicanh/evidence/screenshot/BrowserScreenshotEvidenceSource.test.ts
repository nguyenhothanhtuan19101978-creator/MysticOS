import { describe, expect, it } from "vitest";
import { BrowserScreenshotEvidenceSource } from "./BrowserScreenshotEvidenceSource.js";

describe("BrowserScreenshotEvidenceSource", () => {
  it("captures screenshot data with browser provenance", async () => {
    document.title = "MysticOS Founder Reality";

    const source = new BrowserScreenshotEvidenceSource({
      capture: {
        async capture() {
          return {
            imageData: "data:image/png;base64,TEST-EVIDENCE",
            mimeType: "image/png",
          };
        },
      },
      now: () => new Date("2026-08-23T10:00:00.000Z"),
    });

    const evidence = await source.capture();

    expect(evidence.kind).toBe("screenshot");
    expect(evidence.imageData).toContain("TEST-EVIDENCE");
    expect(evidence.mimeType).toBe("image/png");

    expect(evidence.source.url).toBe(window.location.href);
    expect(evidence.source.route).toBe(window.location.pathname);
    expect(evidence.source.title).toBe("MysticOS Founder Reality");

    expect(evidence.capturedAt).toBe("2026-08-23T10:00:00.000Z");
  });

  it("captures viewport provenance", async () => {
    const source = new BrowserScreenshotEvidenceSource({
      capture: {
        async capture() {
          return {
            imageData: "data:image/png;base64,VIEWPORT",
            mimeType: "image/png",
          };
        },
      },
    });

    const evidence = await source.capture();

    expect(evidence.viewport.width).toBe(window.innerWidth);
    expect(evidence.viewport.height).toBe(window.innerHeight);
    expect(evidence.viewport.devicePixelRatio).toBe(
      window.devicePixelRatio,
    );
  });

  it("preserves screenshot provider output", async () => {
    const source = new BrowserScreenshotEvidenceSource({
      capture: {
        async capture() {
          return {
            imageData: "SCREENSHOT-BY-MYSTIC-EYES",
            mimeType: "image/webp",
          };
        },
      },
    });

    const evidence = await source.capture();

    expect(evidence.imageData).toBe("SCREENSHOT-BY-MYSTIC-EYES");
    expect(evidence.mimeType).toBe("image/webp");
  });
});