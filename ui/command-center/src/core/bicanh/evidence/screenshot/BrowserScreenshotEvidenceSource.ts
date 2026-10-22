import type {
  ScreenshotCaptureProvider,
  ScreenshotEvidence,
} from "./ScreenshotEvidenceContract.js";

export interface BrowserScreenshotEvidenceSourceOptions {
  readonly capture: ScreenshotCaptureProvider;
  readonly now?: () => Date;
}

export class BrowserScreenshotEvidenceSource {
  private readonly captureProvider: ScreenshotCaptureProvider;
  private readonly now: () => Date;

  constructor(options: BrowserScreenshotEvidenceSourceOptions) {
    this.captureProvider = options.capture;
    this.now = options.now ?? (() => new Date());
  }

  async capture(): Promise<ScreenshotEvidence> {
    const captured = await this.captureProvider.capture();

    return {
      kind: "screenshot",
      imageData: captured.imageData,
      mimeType: captured.mimeType,
      capturedAt: this.now().toISOString(),

      source: {
        url: window.location.href,
        route: window.location.pathname,
        title: document.title,
      },

      viewport: {
        width: window.innerWidth,
        height: window.innerHeight,
        devicePixelRatio: window.devicePixelRatio,
      },
    };
  }
}
