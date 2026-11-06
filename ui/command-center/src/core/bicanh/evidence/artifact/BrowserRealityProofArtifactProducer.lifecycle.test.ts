
import { afterEach, describe, expect, it, vi } from "vitest";

import { PlaywrightBrowserRuntimeOwner } from "../runtime/PlaywrightBrowserRuntimeOwner.js";
import { LiveBrowserRealityProofArtifactProducer } from "./BrowserRealityProofArtifactProducer.js";

describe("LiveBrowserRealityProofArtifactProducer lifecycle", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("calls runtime.stop when runtime.start fails", async () => {
    const startupError = new Error("TEST_STARTUP_FAILURE");

    const startSpy = vi
      .spyOn(PlaywrightBrowserRuntimeOwner.prototype, "start")
      .mockRejectedValue(startupError);

    const stopSpy = vi
      .spyOn(PlaywrightBrowserRuntimeOwner.prototype, "stop")
      .mockResolvedValue();

    const producer = new LiveBrowserRealityProofArtifactProducer({
      targetUrl: "http://127.0.0.1:5199/",
      allowedTargetHosts: ["127.0.0.1"],
    });

    await expect(producer.produce()).rejects.toBe(startupError);

    expect(startSpy).toHaveBeenCalledOnce();
    expect(stopSpy).toHaveBeenCalledOnce();
  });

  it("preserves the startup error when runtime.stop also fails", async () => {
    const startupError = new Error("TEST_STARTUP_FAILURE");
    const cleanupError = new Error("TEST_CLEANUP_FAILURE");

    vi.spyOn(PlaywrightBrowserRuntimeOwner.prototype, "start")
      .mockRejectedValue(startupError);

    const stopSpy = vi
      .spyOn(PlaywrightBrowserRuntimeOwner.prototype, "stop")
      .mockRejectedValue(cleanupError);

    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    const producer = new LiveBrowserRealityProofArtifactProducer({
      targetUrl: "http://127.0.0.1:5199/",
      allowedTargetHosts: ["127.0.0.1"],
    });

    await expect(producer.produce()).rejects.toBe(startupError);

    expect(stopSpy).toHaveBeenCalledOnce();

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "REALITY PRODUCER: cleanup failed after operation failure; preserving original error",
    );

    expect(cleanupError).not.toBe(startupError);
  });
});
