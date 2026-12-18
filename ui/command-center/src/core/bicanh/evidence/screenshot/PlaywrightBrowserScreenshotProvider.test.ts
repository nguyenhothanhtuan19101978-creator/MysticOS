import { createServer, type Server } from "node:http";

import { describe, expect, it } from "vitest";

import { PlaywrightBrowserScreenshotProvider } from "./PlaywrightBrowserScreenshotProvider.js";

import { PlaywrightBrowserRuntimeOwner } from "../runtime/PlaywrightBrowserRuntimeOwner.js";

async function startHtmlServer(
  html: string,
): Promise<{ url: string; close: () => Promise<void> }> {
  const server: Server = createServer((_request, response) => {
    response.writeHead(200, {
      "content-type": "text/html; charset=utf-8",
    });
    response.end(html);
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();

  if (!address || typeof address === "string") {
    throw new Error("SCREENSHOT_TEST_SERVER_ADDRESS_UNAVAILABLE");
  }

  return {
    url: `http://127.0.0.1:${address.port}/`,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  };
}

function runtimeFor(url: string): PlaywrightBrowserRuntimeOwner {
  return new PlaywrightBrowserRuntimeOwner({
    targetUrl: url,
    allowedTargetHosts: ["127.0.0.1"],
  });
}

describe("PlaywrightBrowserScreenshotProvider", () => {
  it("rejects capture before browser connection", async () => {
    const provider = new PlaywrightBrowserScreenshotProvider();

    await expect(provider.capture()).rejects.toThrow(
      "REAL_BROWSER_NOT_CONNECTED",
    );
  });

  it("preserves explicit CDP configuration", () => {
    const provider = new PlaywrightBrowserScreenshotProvider({
      cdpEndpoint: "http://127.0.0.1:9222",
      pageIndex: 0,
    });

    expect(provider).toBeDefined();
  });

  it("captures from an owned browser runtime without CDP", async () => {
    const target = await startHtmlServer(
      "<!doctype html><html><head><title>MysticOS Browser Reality</title></head><body><h1>MysticOS Browser Reality</h1></body></html>",
    );

    const runtime = runtimeFor(target.url);

    try {
      await runtime.start();

      const provider = new PlaywrightBrowserScreenshotProvider({ runtime });
      const evidence = await provider.capture();

      expect(evidence.url).toBe(target.url);
      expect(evidence.title).toBe("MysticOS Browser Reality");
      expect(evidence.viewport.width).toBeGreaterThan(0);
      expect(evidence.viewport.height).toBeGreaterThan(0);
      expect(evidence.imageData).toMatch(/^data:image\/png;base64,/);
    } finally {
      await runtime.stop();
      await target.close();
    }
  });

  it("waits for the visible command surface before taking the screenshot", async () => {
    const target = await startHtmlServer(`
      <!doctype html>
      <html>
        <head><title>Delayed Command Surface</title></head>
        <body>
          <div id="root"></div>
          <canvas style="position:fixed;left:0;top:0;width:10px;height:10px"></canvas>
          <script>
            setTimeout(() => {
              const marker = document.createElement("div");
              Object.assign(marker.style, {
                position: "fixed",
                left: "10px",
                top: "10px",
                width: "100px",
                height: "100px",
                backgroundColor: "rgb(255, 0, 255)",
                zIndex: "9999",
              });
              document.body.appendChild(marker);

              const main = document.createElement("main");
              main.innerHTML = "<h1>Delayed Command Surface Ready</h1>";
              Object.assign(main.style, {
                position: "fixed",
                left: "120px",
                top: "10px",
                color: "rgb(0, 0, 0)",
                backgroundColor: "rgb(255, 255, 255)",
                zIndex: "10000",
              });
              document.body.appendChild(main);
            }, 800);
          </script>
        </body>
      </html>
    `);

    const runtime = runtimeFor(target.url);

    try {
      await runtime.start();

      const page = runtime.page();
      const provider = new PlaywrightBrowserScreenshotProvider({ runtime });
      const evidence = await provider.capture();

      expect(evidence.imageData.startsWith("data:image/png;base64,")).toBe(
        true,
      );

      const capturedPixel = await page.evaluate(async (imageData) => {
        const image = new Image();
        image.src = imageData;

        await new Promise<void>((resolve, reject) => {
          image.onload = () => resolve();
          image.onerror = () =>
            reject(new Error("SCREENSHOT_PNG_DECODE_FAILED"));
        });

        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("SCREENSHOT_DECODE_CONTEXT_MISSING");

        context.drawImage(image, 0, 0);
        return Array.from(context.getImageData(30, 30, 1, 1).data);
      }, evidence.imageData);

      expect(capturedPixel).toEqual([255, 0, 255, 255]);
    } finally {
      await runtime.stop();
      await target.close();
    }
  }, 15000);

  it("waits for the MysticOS command surface when login controls render first", async () => {
    const target = await startHtmlServer(`
      <!doctype html>
      <html>
        <head>
          <title>MysticOS Delayed Command Surface</title>
          <style>
            html, body { margin: 0; padding: 0; }
          </style>
        </head>
        <body>
          <div id="root">
            <div data-mysticos-spatial-shell="true">
              <canvas style="position:fixed;left:0;top:0;width:10px;height:10px"></canvas>
            </div>
            <button>Đăng nhập bằng QR</button>
            <button>Đăng nhập bằng Zalo</button>
          </div>
          <script>
            setTimeout(() => {
              const spatialShell = document.querySelector(
                '[data-mysticos-spatial-shell="true"]',
              );
              const spatialSurface = document.createElement("div");
              spatialSurface.setAttribute("data-spatial-surface", "command");
              Object.assign(spatialSurface.style, {
                position: "fixed",
                left: "120px",
                top: "10px",
                width: "100px",
                height: "100px",
                backgroundColor: "rgb(255, 0, 255)",
                zIndex: "10000",
              });

              const commandSurface = document.createElement("section");
              commandSurface.setAttribute("data-command-surface", "true");
              commandSurface.innerHTML = "<h2>CONSTITUTION DECISION</h2>";
              spatialSurface.appendChild(commandSurface);
              spatialShell.appendChild(spatialSurface);
            }, 800);
          </script>
        </body>
      </html>
    `);

    const runtime = runtimeFor(target.url);

    try {
      await runtime.start();

      const page = runtime.page();
      const provider = new PlaywrightBrowserScreenshotProvider({ runtime });
      const evidence = await provider.capture();

      const capturedPixel = await page.evaluate(async (imageData) => {
        const image = new Image();
        image.src = imageData;

        await new Promise<void>((resolve, reject) => {
          image.onload = () => resolve();
          image.onerror = () =>
            reject(new Error("SCREENSHOT_PNG_DECODE_FAILED"));
        });

        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("SCREENSHOT_DECODE_CONTEXT_MISSING");

        context.drawImage(image, 0, 0);
        return Array.from(context.getImageData(150, 100, 1, 1).data);
      }, evidence.imageData);

      expect(evidence.imageData).toMatch(/^data:image\/png;base64,/);
      expect(capturedPixel).toEqual([255, 0, 255, 255]);
      expect(
        await page
          .locator(
            '[data-mysticos-spatial-shell="true"] [data-command-surface="true"] h2',
          )
          .isVisible(),
      ).toBe(true);
    } finally {
      await runtime.stop();
      await target.close();
    }
  }, 15000);

  it("captures content from an owned browser runtime", async () => {
    const target = await startHtmlServer(
      "<!doctype html><html><body><main><h1>MysticOS Browser Reality</h1><p>Autonomous Evidence</p><button>Inspect</button></main></body></html>",
    );

    const runtime = runtimeFor(target.url);

    try {
      await runtime.start();

      const provider = new PlaywrightBrowserScreenshotProvider({ runtime });
      const evidence = await provider.captureContent();

      expect(evidence.source.url).toBe(target.url);
      expect(evidence.visibleText).toContain("MysticOS Browser Reality");
      expect(evidence.visibleText).toContain("Autonomous Evidence");
      expect(evidence.headings).toContain("MysticOS Browser Reality");
      expect(evidence.counts.headings).toBe(1);
      expect(evidence.counts.interactive).toBe(1);
    } finally {
      await runtime.stop();
      await target.close();
    }
  });

  it("captures visible content when requestAnimationFrame callbacks are stalled", async () => {
    const target = await startHtmlServer(
      "<!doctype html><html><body><main><h1>Stable Reality Content</h1><p>Independent polling</p></main></body></html>",
    );

    const runtime = runtimeFor(target.url);

    try {
      await runtime.start();

      const page = runtime.page();

      await page.evaluate(() => {
        const stalledRequestAnimationFrame: typeof window.requestAnimationFrame =
          () => 0;
        window.requestAnimationFrame = stalledRequestAnimationFrame;
      });

      const provider = new PlaywrightBrowserScreenshotProvider({ runtime });
      const evidence = await provider.captureContent();

      expect(evidence.source.url).toBe(target.url);
      expect(evidence.visibleText).toContain("Stable Reality Content");
      expect(evidence.visibleText).toContain("Independent polling");
    } finally {
      await runtime.stop();
      await target.close();
    }
  }, 15000);

  it("excludes off-viewport elements and text hidden inside visible elements", async () => {
    const target = await startHtmlServer(`
      <!doctype html>
      <html>
        <head>
          <title>Visible Reality Content</title>
          <style>
            #offscreen-panel {
              position: fixed;
              left: -4000px;
              top: 10px;
              width: 240px;
              height: 100px;
            }
            .hidden-copy { display: none; }
          </style>
        </head>
        <body>
          <div id="offscreen-panel" aria-label="System Memory Evidence">
            <p>System Memory Evidence</p>
            <button>Old Action</button>
          </div>
          <main>
            <h1>Living Command Surface</h1>
            <p>Runtime observation <span class="hidden-copy">System Memory Evidence</span> and intelligence insights</p>
            <button>Activate</button>
          </main>
        </body>
      </html>
    `);

    const runtime = runtimeFor(target.url);

    try {
      await runtime.start();

      const provider = new PlaywrightBrowserScreenshotProvider({ runtime });
      const evidence = await provider.captureContent();

      expect(evidence.visibleText).toContain("Living Command Surface");
      expect(evidence.visibleText).toContain("Runtime observation");
      expect(evidence.visibleText).not.toContain("System Memory Evidence");
      expect(evidence.visibleText).not.toContain("Old Action");
      expect(evidence.counts.headings).toBe(1);
      expect(evidence.counts.interactive).toBe(1);
    } finally {
      await runtime.stop();
      await target.close();
    }
  });

  it("rejects content capture when only an empty reality surface is visible", async () => {
    const target = await startHtmlServer(`
        <!doctype html>
        <html>
          <head>
            <title>Empty Reality Surface</title>
            <style>
              [data-reality-3d-surface] {
                display: block;
                width: 160px;
                height: 120px;
              }
            </style>
          </head>
          <body>
            <main data-reality-3d-surface="true"></main>
          </body>
        </html>
      `);

    const runtime = runtimeFor(target.url);

    try {
      console.log("[EMPTY-SURFACE TEST] before runtime.start");
      await runtime.start();
      console.log("[EMPTY-SURFACE TEST] after runtime.start");

      const provider = new PlaywrightBrowserScreenshotProvider({
        runtime,
      });

      console.log("[EMPTY-SURFACE TEST] before captureContent");

      await expect(provider.captureContent()).rejects.toThrow(
        "REALITY_CONTENT_NOT_CAPTURED",
      );

      console.log("[EMPTY-SURFACE TEST] after captureContent assertion");
    } finally {
      console.log("[EMPTY-SURFACE TEST] before runtime.stop");
      await runtime.stop();
      console.log("[EMPTY-SURFACE TEST] after runtime.stop");

      console.log("[EMPTY-SURFACE TEST] before target.close");
      await target.close();
      console.log("[EMPTY-SURFACE TEST] after target.close");
    }
  }, 15000);

  it("captures runtime from an owned browser runtime", async () => {
    const target = await startHtmlServer(
      "<!doctype html><html><body><main><h1>MysticOS Runtime</h1></main></body></html>",
    );

    const runtime = runtimeFor(target.url);

    try {
      await runtime.start();

      const provider = new PlaywrightBrowserScreenshotProvider({ runtime });
      const evidence = await provider.captureRuntime();

      expect(evidence.source.url).toBe(target.url);
      expect(evidence.document.readyState).toBe("complete");
      expect(evidence.document.hasBody).toBe(true);
      expect(evidence.document.bodyChildCount).toBeGreaterThan(0);
      expect(evidence.runtime.online).toBeDefined();
    } finally {
      await runtime.stop();
      await target.close();
    }
  });

  it("captures visible canvas pixels in the screenshot PNG", async () => {
    const target = await startHtmlServer(
      "<!doctype html><html><head><title>Canvas Screenshot Test</title></head><body></body></html>",
    );

    const runtime = runtimeFor(target.url);

    try {
      await runtime.start();

      const page = runtime.page();

      await page.setContent(`
        <!doctype html>
        <html>
          <head>
            <title>Canvas Screenshot Test</title>
            <style>
              html, body { margin: 0; padding: 0; }

              canvas[data-reality-3d-canvas="true"] {
                position: fixed;
                left: 0;
                top: 0;
                display: block;
                visibility: visible;
                width: 160px;
                height: 120px;
              }
            </style>
          </head>
          <body>
            <canvas
              data-reality-3d-canvas="true"
              width="160"
              height="120"
            ></canvas>
          </body>
        </html>
      `);

      await page.evaluate(() => {
        const canvas = document.querySelector(
          'canvas[data-reality-3d-canvas="true"]',
        );

        if (!(canvas instanceof HTMLCanvasElement)) {
          throw new Error("REALITY_TEST_CANVAS_MISSING");
        }

        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("REALITY_TEST_CANVAS_CONTEXT_MISSING");
        }

        context.fillStyle = "rgb(255, 0, 255)";
        context.fillRect(0, 0, canvas.width, canvas.height);
      });

      const provider = new PlaywrightBrowserScreenshotProvider({ runtime });
      const evidence = await provider.capture();

      const decoded = await page.evaluate(async (imageData) => {
        const image = new Image();
        image.src = imageData;

        await new Promise<void>((resolve, reject) => {
          image.onload = () => resolve();
          image.onerror = () =>
            reject(new Error("SCREENSHOT_PNG_DECODE_FAILED"));
        });

        const decodedCanvas = document.createElement("canvas");
        decodedCanvas.width = image.naturalWidth;
        decodedCanvas.height = image.naturalHeight;

        const context = decodedCanvas.getContext("2d");

        if (!context) {
          throw new Error("SCREENSHOT_DECODE_CONTEXT_MISSING");
        }

        context.drawImage(image, 0, 0);

        return {
          width: decodedCanvas.width,
          height: decodedCanvas.height,
          pixel: Array.from(context.getImageData(30, 30, 1, 1).data),
        };
      }, evidence.imageData);

      expect(evidence.imageData).toMatch(/^data:image\/png;base64,/);
      expect(decoded.width).toBeGreaterThan(30);
      expect(decoded.height).toBeGreaterThan(30);
      expect(decoded.pixel).toEqual([255, 0, 255, 255]);
    } finally {
      await runtime.stop();
      await target.close();
    }
  });
});
