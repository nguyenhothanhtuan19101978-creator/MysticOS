import { describe, expect, it } from "vitest";
import { MysticEyesScreenshotAdapter } from "./MysticEyesScreenshotAdapter.js";

describe("MysticEyesScreenshotAdapter", () => {
  it("delegates screenshot capture to Mystic Eyes", async () => {
    let called = false;

    const adapter = new MysticEyesScreenshotAdapter({
      async screenshot() {
        called = true;

        return {
          imageData: "REAL-BROWSER-SCREENSHOT",
          mimeType: "image/png",
        };
      },
    });

    const result = await adapter.capture();

    expect(called).toBe(true);
    expect(result.imageData).toBe("REAL-BROWSER-SCREENSHOT");
    expect(result.mimeType).toBe("image/png");
  });

  it("preserves the browser capture payload", async () => {
    const adapter = new MysticEyesScreenshotAdapter({
      async screenshot() {
        return {
          imageData: "data:image/png;base64,MYSTIC-EYES",
          mimeType: "image/png",
        };
      },
    });

    const result = await adapter.capture();

    expect(result).toEqual({
      imageData: "data:image/png;base64,MYSTIC-EYES",
      mimeType: "image/png",
    });
  });
});
