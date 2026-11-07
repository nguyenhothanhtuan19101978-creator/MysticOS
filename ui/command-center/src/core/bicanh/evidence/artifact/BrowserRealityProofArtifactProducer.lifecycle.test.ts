
import { afterEach, describe, expect, it, vi } from "vitest";

import { PlaywrightBrowserRuntimeOwner } from "../runtime/PlaywrightBrowserRuntimeOwner.js";
import { PlaywrightBrowserScreenshotProvider, type RealBrowserScreenshot } from "../screenshot/PlaywrightBrowserScreenshotProvider.js";
import type { EvidenceContentSnapshot } from "../content/EvidenceContentContract.js";
import type { EvidenceRuntimeSnapshot } from "../runtime/EvidenceRuntimeContract.js";
import { DefaultBrowserRealityProofArtifactBuilder } from "./BrowserRealityProofArtifactBuilder.js";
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

  it("rejects with the cleanup error when production succeeds but runtime.stop fails", async () => {
    const cleanupError = new Error("TEST_CLEANUP_FAILURE");
    const capturedAt = new Date().toISOString();

    const screenshot: RealBrowserScreenshot = {
      imageData: "data:image/png;base64,iVBORw0KGgo=",
      mimeType: "image/png",
      url: "http://127.0.0.1:5199/",
      title: "Lifecycle test",
      capturedAt,
      viewport: {
        width: 1280,
        height: 720,
      },
    };

    const content: EvidenceContentSnapshot = {
      capturedAt,
      source: {
        url: screenshot.url,
        title: screenshot.title,
        route: "/",
      },
      visibleText: "Lifecycle test content",
      headings: ["Lifecycle test"],
      elements: [
        {
          kind: "heading",
          text: "Lifecycle test",
        },
      ],
      counts: {
        headings: 1,
        interactive: 0,
        totalElements: 1,
      },
    };

    const runtimeEvidence: EvidenceRuntimeSnapshot = {
      capturedAt,
      source: {
        url: screenshot.url,
        route: "/",
        title: screenshot.title,
      },
      document: {
        readyState: "complete",
        hasBody: true,
        bodyChildCount: 1,
      },
      runtime: {
        userAgent: "Lifecycle test",
        online: true,
      },
      rendering: {
        hasRenderableSurface: true,
        reality3D: {
          canvasPresent: false,
          ready: false,
          livingScenePresent: false,
        },
      },
      health: {
        errors: [],
        warnings: [],
      },
    };

    const startSpy = vi
      .spyOn(PlaywrightBrowserRuntimeOwner.prototype, "start")
      .mockResolvedValue();

    const stopSpy = vi
      .spyOn(PlaywrightBrowserRuntimeOwner.prototype, "stop")
      .mockRejectedValue(cleanupError);

    const waitSpy = vi
      .spyOn(PlaywrightBrowserScreenshotProvider.prototype, "waitForRenderableSurface")
      .mockResolvedValue();

    const screenshotSpy = vi
      .spyOn(PlaywrightBrowserScreenshotProvider.prototype, "capture")
      .mockResolvedValue(screenshot);

    const contentSpy = vi
      .spyOn(PlaywrightBrowserScreenshotProvider.prototype, "captureContent")
      .mockResolvedValue(content);

    const runtimeSpy = vi
      .spyOn(PlaywrightBrowserScreenshotProvider.prototype, "captureRuntime")
      .mockResolvedValue(runtimeEvidence);

    const buildSpy = vi.spyOn(
      DefaultBrowserRealityProofArtifactBuilder.prototype,
      "build",
    );

    const producer = new LiveBrowserRealityProofArtifactProducer({
      targetUrl: screenshot.url,
      allowedTargetHosts: ["127.0.0.1"],
    });

    await expect(producer.produce()).rejects.toBe(cleanupError);

    expect(startSpy).toHaveBeenCalledOnce();
    expect(waitSpy).toHaveBeenCalledOnce();
    expect(screenshotSpy).toHaveBeenCalledOnce();
    expect(contentSpy).toHaveBeenCalledOnce();
    expect(runtimeSpy).toHaveBeenCalledOnce();
    expect(buildSpy).toHaveBeenCalledOnce();
    expect(stopSpy).toHaveBeenCalledOnce();
  });
  });
});
