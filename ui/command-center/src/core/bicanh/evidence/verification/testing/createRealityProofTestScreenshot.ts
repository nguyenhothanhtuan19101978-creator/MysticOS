import { deflateSync } from "node:zlib";
import type { RealBrowserScreenshot } from "../../screenshot/PlaywrightBrowserScreenshotProvider.js";

export interface RealityProofTestScreenshotOptions {
  readonly url?: string;
  readonly title?: string;
  readonly capturedAt?: string;
  readonly width?: number;
  readonly height?: number;
  readonly colorType?: 2 | 6;
}

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function crc32(buffer: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 1) === 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const typeBytes = Buffer.from(type, "ascii");
  const result = Buffer.alloc(12 + data.length);
  result.writeUInt32BE(data.length, 0);
  typeBytes.copy(result, 4);
  data.copy(result, 8);
  result.writeUInt32BE(
    crc32(result.subarray(4, 8 + data.length)),
    8 + data.length,
  );
  return result;
}

function createPng(width: number, height: number, colorType: 2 | 6): Buffer {
  const channels = colorType === 2 ? 3 : 4;
  const scanlineLength = width * channels + 1;
  const raw = Buffer.alloc(height * scanlineLength);

  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = colorType;

  return Buffer.concat([
    PNG_SIGNATURE,
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

export function createRealityProofTestScreenshot(
  options: RealityProofTestScreenshotOptions = {},
): RealBrowserScreenshot {
  const width = options.width ?? 1280;
  const height = options.height ?? 720;
  const image = createPng(width, height, options.colorType ?? 2);

  return {
    imageData: `data:image/png;base64,${image.toString("base64")}`,
    mimeType: "image/png",
    url: options.url ?? "https://mysticos.example.test/",
    title: options.title ?? "Reality Proof test target",
    capturedAt: options.capturedAt ?? "2026-10-12T10:00:00.000Z",
    viewport: { width, height },
  };
}
