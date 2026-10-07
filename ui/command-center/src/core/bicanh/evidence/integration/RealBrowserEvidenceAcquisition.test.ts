import { describe, expect, it } from "vitest";

import type { RealityEvidence } from "../RealityEvidenceContract";

import {
  PlaywrightBrowserRuntimeOwner,
} from "../runtime/PlaywrightBrowserRuntimeOwner";

import {
  PlaywrightBrowserScreenshotProvider,
} from "../screenshot/PlaywrightBrowserScreenshotProvider";

describe("RealBrowserEvidenceAcquisition", () => {
  it("captures screenshot, content, and runtime from the real browser through owned runtime", async () => {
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

      const screenshot =
        await provider.capture();

      const content =
        await provider.captureContent();

      const runtimeEvidence =
        await provider.captureRuntime();

      const realityEvidence: RealityEvidence = {
        kind: "REALITY_EVIDENCE",

        capturedAt:
          new Date().toISOString(),

        screenshot,
        content,
        runtime: runtimeEvidence,
      };

      expect(
        realityEvidence.kind,
      ).toBe("REALITY_EVIDENCE");

      expect(
        realityEvidence.screenshot.imageData,
      ).toBeTruthy();

      expect(
        realityEvidence.screenshot.mimeType,
      ).toBe("image/png");

      
      expect(
        realityEvidence.content.source.url,
      ).toMatch(/^data:text\/html/);

      expect(
        realityEvidence.content.source.title,
      ).toBe(
        "MysticOS Evidence Runtime",
      );

      expect(
        realityEvidence.content.counts.totalElements,
      ).toBeGreaterThanOrEqual(1);

      expect(
        realityEvidence.runtime.source.url,
      ).toMatch(/^data:text\/html/);

      expect(
        realityEvidence.runtime.document.hasBody,
      ).toBe(true);

      expect(
        realityEvidence.runtime.document.bodyChildCount,
      ).toBeGreaterThan(0);

      expect(
        realityEvidence.runtime.runtime.userAgent,
      ).toBeTruthy();
    } finally {
      await runtime.stop();
    }
  }, 15000);
});