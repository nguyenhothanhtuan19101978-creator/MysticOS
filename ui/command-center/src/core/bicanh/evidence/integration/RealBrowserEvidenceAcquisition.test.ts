import { describe, expect, it } from "vitest";
import { PlaywrightBrowserScreenshotProvider } from "../screenshot/PlaywrightBrowserScreenshotProvider";

describe("RealBrowserEvidenceAcquisition", () => {
  it("captures content and runtime from the real browser through CDP", async () => {
    const provider =
      new PlaywrightBrowserScreenshotProvider({
        cdpEndpoint: "http://127.0.0.1:9222",
        pageIndex: 0,
      });

    await provider.connect();

    try {
      const content = await provider.captureContent();
      const runtime = await provider.captureRuntime();

      expect(content.source.url).toMatch(/^https?:\/\//);
      expect(content.source.title).toBeTruthy();
      expect(content.counts.totalElements).toBeGreaterThanOrEqual(0);

      expect(runtime.source.url).toMatch(/^https?:\/\//);
      expect(runtime.document.hasBody).toBe(true);
      expect(runtime.document.bodyChildCount).toBeGreaterThan(0);
      expect(runtime.runtime.userAgent).toBeTruthy();
    } finally {
      await provider.disconnect();
    }
  }, 15000);
});
