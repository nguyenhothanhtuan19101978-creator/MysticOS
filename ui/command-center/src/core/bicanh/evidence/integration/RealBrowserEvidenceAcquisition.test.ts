import { createServer } from "node:http";
import { describe, expect, it } from "vitest";

import type { RealityEvidence } from "../RealityEvidenceContract.js";

import { PlaywrightBrowserRuntimeOwner } from "../runtime/PlaywrightBrowserRuntimeOwner.js";

import { PlaywrightBrowserScreenshotProvider } from "../screenshot/PlaywrightBrowserScreenshotProvider.js";

import type { ScreenshotEvidence } from "../screenshot/ScreenshotEvidenceContract.js";

describe("RealBrowserEvidenceAcquisition", () => {
  it("captures screenshot, content, and runtime from the real browser through owned runtime", async () => {
    const server = createServer((_request, response) => {
      response.writeHead(200, {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
      });

      response.end(
        "<!doctype html>" +
          "<html>" +
          "<head>" +
          "<title>MysticOS Evidence Runtime</title>" +
          "</head>" +
          "<body>" +
          "<main>" +
          "<h1>MysticOS Evidence Runtime</h1>" +
          "</main>" +
          "</body>" +
          "</html>",
      );
    });

    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });

    const address = server.address();

    if (!address || typeof address === "string") {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });

      throw new Error("REALITY_TEST_SERVER_ADDRESS_INVALID");
    }

    const targetUrl = `http://127.0.0.1:${address.port}/`;

    const runtime = new PlaywrightBrowserRuntimeOwner({
      targetUrl,
      allowedTargetHosts: ["127.0.0.1"],
    });

    try {
      await runtime.start();

      const provider = new PlaywrightBrowserScreenshotProvider({
        runtime,
      });

      const screenshot = await provider.capture();
      const content = await provider.captureContent();
      const runtimeEvidence = await provider.captureRuntime();

      const screenshotEvidence: ScreenshotEvidence = {
        kind: "screenshot",
        imageData: screenshot.imageData,
        mimeType: screenshot.mimeType,
        capturedAt: screenshot.capturedAt,
        source: {
          url: screenshot.url,
          route: new URL(screenshot.url).pathname,
          title: screenshot.title,
        },
        viewport: {
          width: screenshot.viewport.width,
          height: screenshot.viewport.height,
          devicePixelRatio: 1,
        },
      };

      const realityEvidence: RealityEvidence = {
        kind: "REALITY_EVIDENCE",
        capturedAt: new Date().toISOString(),
        screenshot: screenshotEvidence,
        content,
        runtime: runtimeEvidence,
      };

      expect(realityEvidence.kind).toBe("REALITY_EVIDENCE");

      expect(realityEvidence.screenshot.imageData).toBeTruthy();

      expect(realityEvidence.screenshot.mimeType).toBe("image/png");

      expect(realityEvidence.content.source.url).toBe(targetUrl);

      expect(realityEvidence.content.source.title).toBe(
        "MysticOS Evidence Runtime",
      );

      expect(
        realityEvidence.content.counts.totalElements,
      ).toBeGreaterThanOrEqual(1);

      expect(realityEvidence.content.headings).toContain(
        "MysticOS Evidence Runtime",
      );

      expect(realityEvidence.runtime.source.url).toBe(targetUrl);

      expect(realityEvidence.runtime.document.hasBody).toBe(true);

      expect(realityEvidence.runtime.document.bodyChildCount).toBeGreaterThan(
        0,
      );

      expect(realityEvidence.runtime.runtime.userAgent).toBeTruthy();
    } finally {
      try {
        await runtime.stop();
      } finally {
        await new Promise<void>((resolve, reject) => {
          server.close((error) => {
            if (error) reject(error);
            else resolve();
          });
        });
      }
    }
  }, 15000);
});
