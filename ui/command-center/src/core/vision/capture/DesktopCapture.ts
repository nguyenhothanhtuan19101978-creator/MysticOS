import type { CaptureFrame } from "./CaptureTypes";

export class DesktopCapture {
  async capture(): Promise<CaptureFrame> {
    return {
      source: "desktop",
      width: 0,
      height: 0,
      timestamp: Date.now(),
    };
  }
}

export const desktopCapture = new DesktopCapture();