import { BrowserScreenshotRealityInterpreter } from "../interpretation/BrowserScreenshotRealityInterpreter";
import { BrowserScreenshotRealityObserver } from "../observation/BrowserScreenshotRealityObserver";
import { BrowserRealityEvidenceAssembler } from "../assembly/BrowserRealityEvidenceAssembler";
import { BrowserRealityEvidenceConsumer } from "../consumer/BrowserRealityEvidenceConsumer";
import { PlaywrightBrowserScreenshotProvider } from "../screenshot/PlaywrightBrowserScreenshotProvider";
import { DefaultBrowserRealityProofArtifactBuilder } from "./BrowserRealityProofArtifactBuilder";
import type { BrowserRealityProofArtifact } from "./BrowserRealityProofArtifactContract";

export interface BrowserRealityProofArtifactProducer {
  produce(): Promise<BrowserRealityProofArtifact>;
}

export class LiveBrowserRealityProofArtifactProducer
  implements BrowserRealityProofArtifactProducer
{
  private readonly screenshotProvider =
    new PlaywrightBrowserScreenshotProvider({
      targetUrl: "http://localhost:5173/",
    });

  private readonly interpreter =
    new BrowserScreenshotRealityInterpreter();

  private readonly observer =
    new BrowserScreenshotRealityObserver();

  private readonly assembler =
    new BrowserRealityEvidenceAssembler();

  private readonly consumer =
    new BrowserRealityEvidenceConsumer();

  private readonly artifactBuilder =
    new DefaultBrowserRealityProofArtifactBuilder();

  async produce(): Promise<BrowserRealityProofArtifact> {
    await this.screenshotProvider.connect();

    try {
      const screenshot =
        await this.screenshotProvider.capture();

      const interpretation =
        this.interpreter.interpret(screenshot);

      const observation =
        this.observer.observe({
          interpretation,
        });

      const assembly =
        this.assembler.assemble({
          interpretation,
          observation,
        });

      const record =
        this.consumer.consume(assembly);

      return this.artifactBuilder.build({
        proofId: `browser-reality-${Date.now()}`,
        url: record.url,
        title: record.title,
        capturedAt: record.capturedAt,
        viewport: record.viewport,
        signals: observation.signals,

        screenshotPresent:
          interpretation.imagePresent,

        pngSignatureValid:
          interpretation.pngSignatureValid,

        viewportValid:
          interpretation.viewportValid,

        browserRealityReachable:
          interpretation.browserRealityReachable,

        evidenceAccepted:
          record.accepted,
      });
    } finally {
      await this.screenshotProvider.disconnect();
    }
  }
}
