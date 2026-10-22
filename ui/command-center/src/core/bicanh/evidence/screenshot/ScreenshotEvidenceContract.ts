export interface ScreenshotEvidence {
  readonly kind: "screenshot";
  readonly imageData: string;
  readonly mimeType: string;
  readonly capturedAt: string;

  readonly source: {
    readonly url: string;
    readonly route: string;
    readonly title: string;
  };

  readonly viewport: {
    readonly width: number;
    readonly height: number;
    readonly devicePixelRatio: number;
  };
}

export interface ScreenshotCaptureProvider {
  capture(): Promise<{
    readonly imageData: string;
    readonly mimeType: string;
  }>;
}
