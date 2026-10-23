import type {
  ScreenshotRealityInterpretation,
  ScreenshotRealityInterpretationInput,
  ScreenshotRealityInterpreter,
} from "./ScreenshotRealityInterpretationContract.js";

const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];

function decodeBase64Png(input: string): Uint8Array {
  const prefix = "data:image/png;base64,";

  if (!input.startsWith(prefix)) {
    return new Uint8Array();
  }

  const encoded = input.slice(prefix.length);

  try {
    const binary = Buffer.from(encoded, "base64");
    return new Uint8Array(binary);
  } catch {
    return new Uint8Array();
  }
}

function hasValidPngSignature(bytes: Uint8Array): boolean {
  if (bytes.length < PNG_SIGNATURE.length) {
    return false;
  }

  return PNG_SIGNATURE.every(
    (value, index) => bytes[index] === value,
  );
}

export class BrowserScreenshotRealityInterpreter
  implements ScreenshotRealityInterpreter
{
  interpret(
    input: ScreenshotRealityInterpretationInput,
  ): ScreenshotRealityInterpretation {
    const bytes = decodeBase64Png(input.imageData);

    const pngSignatureValid = hasValidPngSignature(bytes);

    const viewportValid =
      input.viewport.width > 0 &&
      input.viewport.height > 0;

    const imagePresent = bytes.length > 0;

    const browserRealityReachable =
      input.url.startsWith("http://") ||
      input.url.startsWith("https://");

    const observations: string[] = [];

    if (imagePresent) {
      observations.push("REAL_SCREENSHOT_PRESENT");
    } else {
      observations.push("REAL_SCREENSHOT_MISSING");
    }

    if (pngSignatureValid) {
      observations.push("PNG_SIGNATURE_VALID");
    } else {
      observations.push("PNG_SIGNATURE_INVALID");
    }

    if (viewportValid) {
      observations.push("REAL_VIEWPORT_VALID");
    } else {
      observations.push("REAL_VIEWPORT_INVALID");
    }

    if (browserRealityReachable) {
      observations.push("BROWSER_REALITY_REACHABLE");
    } else {
      observations.push("BROWSER_REALITY_UNREACHABLE");
    }

    return {
      kind: "SCREENSHOT_REALITY_INTERPRETATION",
      valid:
        imagePresent &&
        pngSignatureValid &&
        viewportValid &&
        browserRealityReachable,
      imagePresent,
      pngSignatureValid,
      viewportValid,
      browserRealityReachable,
      url: input.url,
      title: input.title,
      capturedAt: input.capturedAt,
      viewport: input.viewport,
      observations,
    };
  }
}