export type CaptureSource = "desktop" | "window";

export interface CaptureFrame {
  source: CaptureSource;
  width: number;
  height: number;
  timestamp: number;
  image?: ImageBitmap | Blob | string;
}