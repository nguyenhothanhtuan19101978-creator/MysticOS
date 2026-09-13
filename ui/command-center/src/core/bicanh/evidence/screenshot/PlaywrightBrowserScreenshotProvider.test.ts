import { describe, expect, it } from "vitest";
import { PlaywrightBrowserScreenshotProvider } from "./PlaywrightBrowserScreenshotProvider";
import { PlaywrightBrowserRuntimeOwner } from "../runtime/PlaywrightBrowserRuntimeOwner";

describe("PlaywrightBrowserScreenshotProvider", () => {
  it("rejects capture before browser connection", async () => {
    const provider = new PlaywrightBrowserScreenshotProvider();

    await expect(provider.capture()).rejects.toThrow(
      "REAL_BROWSER_NOT_CONNECTED",
    );
  });

  it("preserves explicit CDP configuration", () => {
    const provider = new PlaywrightBrowserScreenshotProvider({
      cdpEndpoint: "http://127.0.0.1:9222",
      pageIndex: 0,
    });

    expect(provider).toBeDefined();
  });
});
  it("captures from an owned browser runtime without CDP", async () => {
    const runtime =
      new PlaywrightBrowserRuntimeOwner({
        targetUrl: "data:text/html,<h1>MysticOS Browser Reality</h1>",
      });

    await runtime.start();

    try {
      const provider =
        new PlaywrightBrowserScreenshotProvider({
          runtime,
        });

      const evidence =
        await provider.capture();

      expect(evidence.url).toMatch(/^data:text\/html/);
      expect(evidence.title).toBeDefined();
      expect(evidence.viewport.width).toBeGreaterThan(0);
      expect(evidence.viewport.height).toBeGreaterThan(0);
      expect(evidence.imageData).toMatch(
        /^data:image\/png;base64,/,
      );
    } finally {
      await runtime.stop();
    }
  });

  it("captures content from an owned browser runtime", async () => {
    const runtime =
      new PlaywrightBrowserRuntimeOwner({
        targetUrl:
          "data:text/html,<main><h1>MysticOS Browser Reality</h1><p>Autonomous Evidence</p><button>Inspect</button></main>",
      });

    await runtime.start();

    try {
      const provider =
        new PlaywrightBrowserScreenshotProvider({
          runtime,
        });

      const evidence =
        await provider.captureContent();

      expect(evidence.source.url).toMatch(/^data:text\/html/);
      expect(evidence.visibleText).toContain(
        "MysticOS Browser Reality",
      );
      expect(evidence.visibleText).toContain(
        "Autonomous Evidence",
      );
      expect(evidence.headings).toContain(
        "MysticOS Browser Reality",
      );
      expect(evidence.counts.headings).toBe(1);
      expect(evidence.counts.interactive).toBe(1);
    } finally {
      await runtime.stop();
    }
  });

  it("captures runtime from an owned browser runtime", async () => {
    const runtime =
      new PlaywrightBrowserRuntimeOwner({
        targetUrl:
          "data:text/html,<main><h1>MysticOS Runtime</h1></main>",
      });

    await runtime.start();

    try {
      const provider =
        new PlaywrightBrowserScreenshotProvider({
          runtime,
        });

      const evidence =
        await provider.captureRuntime();

      expect(evidence.source.url).toMatch(/^data:text\/html/);
      expect(evidence.document.readyState).toBe(
        "complete",
      );
      expect(evidence.document.hasBody).toBe(true);
      expect(evidence.document.bodyChildCount).toBeGreaterThan(0);
      expect(evidence.runtime.online).toBeDefined();
    } finally {
      await runtime.stop();
    }
  });
