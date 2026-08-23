import type {
  ScreenshotCaptureProvider,
  ScreenshotEvidence,
} from "./screenshot/ScreenshotEvidenceContract";

import { BrowserScreenshotEvidenceSource } from "./screenshot/BrowserScreenshotEvidenceSource";

export class ScreenshotEvidenceCapture {
  private readonly source: BrowserScreenshotEvidenceSource;

  constructor(provider: ScreenshotCaptureProvider) {
    this.source = new BrowserScreenshotEvidenceSource({
      capture: provider,
    });
  }

  capture(): Promise<ScreenshotEvidence> {
    return this.source.capture();
  }
}