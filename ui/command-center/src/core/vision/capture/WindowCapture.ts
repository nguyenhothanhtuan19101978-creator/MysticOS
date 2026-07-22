import type { CaptureFrame } from "./CaptureTypes";

export class WindowCapture {
  async capture(): Promise<CaptureFrame> {
    return {
      source: "window",
      width: 0,
      height: 0,
      timestamp: Date.now(),
    };
  }
}

export const windowCapture = new WindowCapture();