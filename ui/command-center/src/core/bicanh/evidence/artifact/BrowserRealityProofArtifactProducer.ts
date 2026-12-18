import { BrowserScreenshotRealityInterpreter } from "../interpretation/BrowserScreenshotRealityInterpreter.js";
import { BrowserScreenshotRealityObserver } from "../observation/BrowserScreenshotRealityObserver.js";
import { BrowserRealityEvidenceAssembler } from "../assembly/BrowserRealityEvidenceAssembler.js";
import { BrowserRealityEvidenceConsumer } from "../consumer/BrowserRealityEvidenceConsumer.js";
import { PlaywrightBrowserScreenshotProvider } from "../screenshot/PlaywrightBrowserScreenshotProvider.js";
import type { RealBrowserScreenshot } from "../screenshot/PlaywrightBrowserScreenshotProvider.js";
import { PlaywrightBrowserRuntimeOwner } from "../runtime/PlaywrightBrowserRuntimeOwner.js";
import { DefaultBrowserRealityProofArtifactBuilder } from "./BrowserRealityProofArtifactBuilder.js";
import type { BrowserRealityProofArtifact } from "./BrowserRealityProofArtifactContract.js";
import type { ScreenshotEvidence } from "../screenshot/ScreenshotEvidenceContract.js";
import type { RealityEvidence } from "../RealityEvidenceContract.js";
import type { EvidenceRuntimeSnapshot } from "../runtime/EvidenceRuntimeContract.js";

export interface BrowserRealityProofCapture {
  readonly artifact: BrowserRealityProofArtifact;
  readonly screenshot: RealBrowserScreenshot;
  readonly runtimeObservation: EvidenceRuntimeSnapshot;
}

export interface BrowserRealityProofArtifactProducer {
  produce(): Promise<BrowserRealityProofArtifact>;
  produceCapture(): Promise<BrowserRealityProofCapture>;
}

export interface LiveBrowserRealityProofArtifactProducerOptions {
  readonly targetUrl?: string;
  readonly headless?: boolean;
  readonly allowedTargetHosts: readonly string[];
  readonly onScreenshotCaptured?: (
    screenshot: RealBrowserScreenshot,
  ) => void | Promise<void>;
}

export class LiveBrowserRealityProofArtifactProducer implements BrowserRealityProofArtifactProducer {
  private readonly runtime: PlaywrightBrowserRuntimeOwner;

  private captureQueue: Promise<void> = Promise.resolve();

  private readonly screenshotProvider: PlaywrightBrowserScreenshotProvider;

  private readonly targetUrl: string;

  private readonly onScreenshotCaptured: LiveBrowserRealityProofArtifactProducerOptions["onScreenshotCaptured"];

  private readonly interpreter = new BrowserScreenshotRealityInterpreter();

  private readonly observer = new BrowserScreenshotRealityObserver();

  private readonly assembler = new BrowserRealityEvidenceAssembler();

  private readonly consumer = new BrowserRealityEvidenceConsumer();

  private readonly artifactBuilder =
    new DefaultBrowserRealityProofArtifactBuilder();

  constructor(options: LiveBrowserRealityProofArtifactProducerOptions) {
    this.onScreenshotCaptured = options.onScreenshotCaptured;

    this.targetUrl =
      options.targetUrl ??
      process.env.MYSTICOS_REALITY_TARGET_URL ??
      "http://127.0.0.1:5173/";

    this.runtime = new PlaywrightBrowserRuntimeOwner({
      targetUrl: this.targetUrl,
      headless: options.headless ?? true,
      allowedTargetHosts: options.allowedTargetHosts,
      diagnosticLabel: "inspection-browser",
    });

    this.screenshotProvider = new PlaywrightBrowserScreenshotProvider({
      runtime: this.runtime,
      diagnosticLabel: "inspection-browser",
    });
  }

  produce(): Promise<BrowserRealityProofArtifact> {
    return this.produceCapture().then(({ artifact }) => artifact);
  }

  produceCapture(): Promise<BrowserRealityProofCapture> {
    const capture = this.captureQueue.then(() => this.produceCaptureInternal());
    this.captureQueue = capture.then(
      () => undefined,
      () => undefined,
    );
    return capture;
  }

  private async produceCaptureInternal(): Promise<BrowserRealityProofCapture> {
    const startedAt = Date.now();

    let operationFailed = false;
    let operationError: unknown;
    let artifact: BrowserRealityProofArtifact | undefined;
    let capturedScreenshot: RealBrowserScreenshot | undefined;
    let capturedRuntimeObservation: EvidenceRuntimeSnapshot | undefined;

    console.log("=== REALITY PRODUCER: RUNTIME START ===", {
      targetHost: (() => {
        try {
          return new URL(this.targetUrl).hostname;
        } catch {
          return "invalid-url";
        }
      })(),
      elapsedMs: Date.now() - startedAt,
    });

    try {
      await this.runtime.start();

      console.log("=== REALITY PRODUCER: RUNTIME START COMPLETE ===", {
        elapsedMs: Date.now() - startedAt,
      });

      console.log("=== REALITY PRODUCER: SURFACE WAIT START ===", {
        elapsedMs: Date.now() - startedAt,
      });

      await this.screenshotProvider.waitForRenderableSurface();

      console.log("=== REALITY PRODUCER: SURFACE WAIT COMPLETE ===", {
        elapsedMs: Date.now() - startedAt,
      });

      console.log("=== REALITY PRODUCER: SCREENSHOT START ===", {
        elapsedMs: Date.now() - startedAt,
      });

      const screenshot = await this.screenshotProvider.capture();
      capturedScreenshot = screenshot;

      await this.onScreenshotCaptured?.(screenshot);

      console.log("=== REALITY PRODUCER: SCREENSHOT COMPLETE ===", {
        elapsedMs: Date.now() - startedAt,
      });

      console.log("=== REALITY PRODUCER: CONTENT START ===", {
        elapsedMs: Date.now() - startedAt,
      });

      const content = await this.screenshotProvider.captureContent();

      console.log("=== REALITY PRODUCER: RUNTIME EVIDENCE START ===", {
        elapsedMs: Date.now() - startedAt,
      });

      const runtimeEvidence = await this.screenshotProvider.captureRuntime();
      capturedRuntimeObservation = runtimeEvidence;

      console.log("=== REALITY PRODUCER: RUNTIME EVIDENCE COMPLETE ===", {
        elapsedMs: Date.now() - startedAt,
      });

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

      console.log("=== REALITY PRODUCER: CONTENT COMPLETE ===", {
        elapsedMs: Date.now() - startedAt,
      });

      const interpretation = this.interpreter.interpret({
        imageData: realityEvidence.screenshot.imageData,
        mimeType: "image/png",
        url: realityEvidence.screenshot.source.url,
        title: realityEvidence.screenshot.source.title,
        capturedAt: realityEvidence.screenshot.capturedAt,
        viewport: {
          width: realityEvidence.screenshot.viewport.width,
          height: realityEvidence.screenshot.viewport.height,
        },
      });

      const observation = this.observer.observe({
        interpretation,
      });

      const assembly = this.assembler.assemble({
        interpretation,
        observation,
      });

      const record = this.consumer.consume(assembly);

      artifact = this.artifactBuilder.build({
        proofId: `browser-reality-${Date.now()}`,
        url: record.url,
        title: record.title,
        capturedAt: record.capturedAt,
        content: {
          visibleText: content.visibleText,
          headings: content.headings,
          counts: content.counts,
        },
        viewport: record.viewport,
        signals: observation.signals,
        screenshotPresent: interpretation.imagePresent,
        pngSignatureValid: interpretation.pngSignatureValid,
        viewportValid: interpretation.viewportValid,
        browserRealityReachable: interpretation.browserRealityReachable,
        evidenceAccepted: record.accepted,
      });
    } catch (error) {
      operationFailed = true;
      operationError = error;
    }

    console.log("=== REALITY PRODUCER: RUNTIME STOP START ===");

    try {
      await this.runtime.stop();

      console.log("=== REALITY PRODUCER: RUNTIME STOP COMPLETE ===", {
        elapsedMs: Date.now() - startedAt,
      });
    } catch (cleanupError) {
      if (operationFailed) {
        // Preserve the original startup/capture/production error.
        // RuntimeOwner also records its own cleanup failure.
        console.error(
          "REALITY PRODUCER: cleanup failed after operation failure; preserving original error",
        );
      } else {
        // A successful artifact must not be returned if runtime cleanup failed.
        operationFailed = true;
        operationError = cleanupError;
      }
    }

    if (operationFailed) {
      throw operationError;
    }

    if (!artifact || !capturedScreenshot || !capturedRuntimeObservation) {
      throw new Error("REALITY_ARTIFACT_NOT_PRODUCED");
    }

    return {
      artifact,
      screenshot: capturedScreenshot,
      runtimeObservation: capturedRuntimeObservation,
    };
  }
}
