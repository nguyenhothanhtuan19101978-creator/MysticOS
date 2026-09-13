import { describe, expect, it } from "vitest";

import {
  PlaywrightBrowserRuntimeOwner,
} from "../runtime/PlaywrightBrowserRuntimeOwner";

import {
  PlaywrightBrowserScreenshotProvider,
} from "../screenshot/PlaywrightBrowserScreenshotProvider";

describe("RealBrowserEvidenceAcquisition", () => {
  it("captures content and runtime from the real browser through owned runtime", async () => {
    const runtime =
      new PlaywrightBrowserRuntimeOwner({
        targetUrl:
          "data:text/html," +
          "<title>MysticOS Evidence Runtime</title>" +
          "<main><h1>MysticOS Evidence Runtime</h1></main>",
      });

    await runtime.start();

    try {
      const provider =
        new PlaywrightBrowserScreenshotProvider({
          runtime,
        });

      const content =
        await provider.captureContent();

      const runtimeEvidence =
        await provider.captureRuntime();

      expect(content.source.url).toMatch(/^data:text\/html/);
      expect(content.source.title).toBe(
        "MysticOS Evidence Runtime",
      );
      expect(content.counts.totalElements).toBeGreaterThanOrEqual(1);

      expect(runtimeEvidence.source.url).toMatch(
        /^data:text\/html/,
      );
      expect(runtimeEvidence.document.hasBody).toBe(true);
      expect(
        runtimeEvidence.document.bodyChildCount,
      ).toBeGreaterThan(0);
      expect(
        runtimeEvidence.runtime.userAgent,
      ).toBeTruthy();
    } finally {
      await runtime.stop();
    }
  }, 15000);
});
