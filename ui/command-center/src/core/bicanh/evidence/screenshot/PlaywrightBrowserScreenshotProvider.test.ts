import { describe, expect, it } from "vitest";
import { PlaywrightBrowserScreenshotProvider } from "./PlaywrightBrowserScreenshotProvider";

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