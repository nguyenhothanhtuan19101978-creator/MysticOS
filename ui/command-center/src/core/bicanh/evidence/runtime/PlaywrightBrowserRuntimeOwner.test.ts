import { describe, expect, it } from "vitest";

import { PlaywrightBrowserRuntimeOwner } from "./PlaywrightBrowserRuntimeOwner";

describe("PlaywrightBrowserRuntimeOwner", () => {
  it("owns a real browser lifecycle and exposes a live page", async () => {
    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: "about:blank",
    });

    await owner.start();

    try {
      const page = owner.page();

      expect(page).toBeDefined();
      expect(await page.evaluate(() => navigator.userAgent)).toBeTruthy();
      expect(await page.evaluate(() => document.readyState)).toBeTruthy();
    } finally {
      await owner.stop();
    }
  }, 15000);

  it("releases the owned browser and invalidates the page after stop", async () => {
    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: "about:blank",
    });

    await owner.start();

    const page = owner.page();

    expect(await page.evaluate(() => document.readyState)).toBeTruthy();

    await owner.stop();

    expect(() => owner.page()).toThrow("REAL_BROWSER_RUNTIME_NOT_STARTED");
  });

  it("releases the browser when navigation fails", async () => {
    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: "http://127.0.0.1:1",
    });

    await expect(owner.start()).rejects.toThrow();

    expect(() => owner.page()).toThrow("REAL_BROWSER_RUNTIME_NOT_STARTED");
  }, 15000);
});
