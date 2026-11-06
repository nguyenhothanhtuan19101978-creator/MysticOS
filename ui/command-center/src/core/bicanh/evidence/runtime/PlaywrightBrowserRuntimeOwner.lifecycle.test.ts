
import { afterEach, describe, expect, it, vi } from "vitest";
import { chromium, type Browser } from "playwright";

import { PlaywrightBrowserRuntimeOwner } from "./PlaywrightBrowserRuntimeOwner.js";

describe("PlaywrightBrowserRuntimeOwner lifecycle", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("retries browser cleanup after partial startup failure", async () => {
    const startupError = new Error("TEST_CONTEXT_STARTUP_FAILURE");

    const close = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error("TEST_FIRST_CLOSE_FAILURE"))
      .mockResolvedValueOnce(undefined);

    const browser = {
      close,
      contexts: vi.fn(() => []),
      newContext: vi.fn().mockRejectedValue(startupError),
    } as unknown as Browser;

    vi.spyOn(chromium, "launch").mockResolvedValue(browser);

    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.spyOn(console, "warn").mockImplementation(() => undefined);

    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: "http://127.0.0.1:5199/",
      allowedTargetHosts: ["127.0.0.1"],
      headless: true,
    });

    await expect(owner.start()).rejects.toBe(startupError);

    // Startup cleanup attempted, but the browser is still owned.
    expect(close).toHaveBeenCalledTimes(1);

    // Producer's finally block can retry cleanup through stop().
    await owner.stop();

    expect(close).toHaveBeenCalledTimes(2);

    // Successful cleanup must be idempotent.
    await owner.stop();

    expect(close).toHaveBeenCalledTimes(2);

    expect(() => owner.page()).toThrow(
      "REAL_BROWSER_RUNTIME_NOT_STARTED",
    );
  });
});
