import type {
  ScreenshotCaptureProvider,
} from "./ScreenshotEvidenceContract.js";

export interface MysticEyesBrowserScreenshotTarget {
  screenshot(): Promise<{
    readonly imageData: string;
    readonly mimeType: string;
  }>;
}

export class MysticEyesScreenshotAdapter
  implements ScreenshotCaptureProvider
{
  private readonly target: MysticEyesBrowserScreenshotTarget;

  constructor(target: MysticEyesBrowserScreenshotTarget) {
    this.target = target;
  }

  capture(): Promise<{
    readonly imageData: string;
    readonly mimeType: string;
  }> {
    return this.target.screenshot();
  }
}