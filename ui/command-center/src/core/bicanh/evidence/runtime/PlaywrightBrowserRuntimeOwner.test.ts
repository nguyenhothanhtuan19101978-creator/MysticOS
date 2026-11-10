import { createServer, type Server } from "node:http";
import { describe, expect, it, vi } from "vitest";
import { chromium, type Browser } from "playwright";
import { createHash } from "node:crypto";

import { PlaywrightBrowserRuntimeOwner } from "./PlaywrightBrowserRuntimeOwner.js";

async function startLocalServer(): Promise<{
  url: string;
  close: () => Promise<void>;
}> {
  const server: Server = createServer((req, res) => {
    const pathname = new URL(req.url ?? "/", "http://127.0.0.1").pathname;

    if (pathname === "/sw.js") {
      res.writeHead(200, {
        "content-type": "application/javascript; charset=utf-8",
        "cache-control": "no-cache",
      });
      res.end(`
        self.addEventListener("install", (event) => {
          event.waitUntil(self.skipWaiting());
        });
        self.addEventListener("activate", (event) => {
          event.waitUntil(self.clients.claim());
        });
      `);
      return;
    }

    res.writeHead(200, {
      "content-type": "text/html; charset=utf-8",
    });
    res.end(
      "<!doctype html><html><body><main>MysticOS runtime test</main></body></html>",
    );
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();

  if (!address || typeof address === "string") {
    throw new Error("Test server did not bind TCP");
  }

  return {
    url: `http://127.0.0.1:${address.port}/`,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  };
}

describe("PlaywrightBrowserRuntimeOwner", () => {
  it("owns a real browser lifecycle and exposes a live page", async () => {
    const target = await startLocalServer();
    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: target.url,
      allowedTargetHosts: ["127.0.0.1"],
    });

    try {
      await owner.start();
      const page = owner.page();
      expect(page).toBeDefined();
      expect(await page.evaluate(() => navigator.userAgent)).toBeTruthy();
      expect(await page.evaluate(() => document.readyState)).toBeTruthy();
    } finally {
      await owner.stop();
      await target.close();
    }
  }, 15000);

  it("keeps service workers disabled in the browser context", async () => {
    const target = await startLocalServer();
    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: target.url,
      allowedTargetHosts: ["127.0.0.1"],
    });

    try {
      await owner.start();

      const page = owner.page();

      const registrationState = await page.evaluate(async () => {
        try {
          const registration = await navigator.serviceWorker.register("/sw.js");

          return {
            registrationResolved: true,
            active: registration.active !== null,
            installing: registration.installing !== null,
            waiting: registration.waiting !== null,
          };
        } catch (error) {
          return {
            registrationResolved: false,
            error: error instanceof Error ? error.message : String(error),
            active: false,
            installing: false,
            waiting: false,
          };
        }
      });

      expect(registrationState.active).toBe(false);
      expect(registrationState.installing).toBe(false);
      expect(registrationState.waiting).toBe(false);
      expect(page.context().serviceWorkers()).toHaveLength(0);
    } finally {
      await owner.stop();
      await target.close();
    }
  }, 15000);

  it("releases the owned browser and invalidates the page after stop", async () => {
    const target = await startLocalServer();
    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: target.url,
      allowedTargetHosts: ["127.0.0.1"],
    });

    try {
      await owner.start();
      const page = owner.page();
      expect(await page.evaluate(() => document.readyState)).toBeTruthy();
      await owner.stop();
      expect(() => owner.page()).toThrow("REAL_BROWSER_RUNTIME_NOT_STARTED");
    } finally {
      await owner.stop();
      await target.close();
    }
  }, 15000);

  it("releases the browser when navigation fails", async () => {
    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: "http://127.0.0.1:1",
      allowedTargetHosts: ["127.0.0.1"],
    });

    await expect(owner.start()).rejects.toThrow();
    expect(() => owner.page()).toThrow("REAL_BROWSER_RUNTIME_NOT_STARTED");
  }, 15000);

  it("rejects a missing explicit allowlist before launch", async () => {
    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: "https://mysticos.example.test/",
    });

    await expect(owner.start()).rejects.toThrow(
      "PLAYWRIGHT_ALLOWED_TARGET_HOSTS_INVALID",
    );
  });

  it("blocks redirects to hostnames outside the explicit allowlist", async () => {
    const server: Server = createServer((_req, res) => {
      res.writeHead(302, { location: "http://192.0.2.1/redirect-target" });
      res.end();
    });

    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });

    const address = server.address();

    if (!address || typeof address === "string") {
      throw new Error("Redirect test server did not bind TCP");
    }

    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: `http://127.0.0.1:${address.port}/`,
      allowedTargetHosts: ["127.0.0.1"],
    });

    try {
      await expect(owner.start()).rejects.toThrow();
      expect(() => owner.page()).toThrow("REAL_BROWSER_RUNTIME_NOT_STARTED");
    } finally {
      await owner.stop();
      await new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
  }, 15000);

  it("blocks same-host requests on a non-target port", async () => {
    let sidePortRequests = 0;

    const sideServer: Server = createServer((_req, res) => {
      sidePortRequests += 1;
      res.writeHead(200, { "content-type": "text/plain" });
      res.end("should not be reached");
    });

    await new Promise<void>((resolve, reject) => {
      sideServer.once("error", reject);
      sideServer.listen(0, "127.0.0.1", resolve);
    });

    const sideAddress = sideServer.address();

    if (!sideAddress || typeof sideAddress === "string") {
      throw new Error("Side-port test server did not bind TCP");
    }

    const targetServer: Server = createServer((_req, res) => {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(
        `<!doctype html><html><body><main>Origin port test</main><script>
          fetch("http://127.0.0.1:${sideAddress.port}/side-port").catch(() => {});
        </script></body></html>`,
      );
    });

    await new Promise<void>((resolve, reject) => {
      targetServer.once("error", reject);
      targetServer.listen(0, "127.0.0.1", resolve);
    });

    const targetAddress = targetServer.address();

    if (!targetAddress || typeof targetAddress === "string") {
      throw new Error("Target test server did not bind TCP");
    }

    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: `http://127.0.0.1:${targetAddress.port}/`,
      allowedTargetHosts: ["127.0.0.1"],
    });

    try {
      await owner.start();
      await owner
        .page()
        .evaluate(() => new Promise((resolve) => setTimeout(resolve, 200)));
      expect(sidePortRequests).toBe(0);
    } finally {
      await owner.stop();

      await Promise.all([
        new Promise<void>((resolve, reject) => {
          targetServer.close((error) => (error ? reject(error) : resolve()));
        }),
        new Promise<void>((resolve, reject) => {
          sideServer.close((error) => (error ? reject(error) : resolve()));
        }),
      ]);
    }
  }, 15000);

  it("blocks popup requests to a non-target port", async () => {
    let sidePortRequests = 0;

    const sideServer: Server = createServer((_req, res) => {
      sidePortRequests += 1;
      res.writeHead(200, { "content-type": "text/plain" });
      res.end("should not be reached");
    });

    await new Promise<void>((resolve, reject) => {
      sideServer.once("error", reject);
      sideServer.listen(0, "127.0.0.1", resolve);
    });

    const sideAddress = sideServer.address();

    if (!sideAddress || typeof sideAddress === "string") {
      throw new Error("Popup side-server did not bind TCP");
    }

    const targetServer: Server = createServer((_req, res) => {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(`
        <!doctype html>
        <html>
          <body>
            <button id="open-popup">Open popup</button>
            <script>
              document.getElementById("open-popup").addEventListener("click", () => {
                window.open(
                  "http://127.0.0.1:${sideAddress.port}/popup-target",
                  "_blank"
                );
              });
            </script>
          </body>
        </html>
      `);
    });

    await new Promise<void>((resolve, reject) => {
      targetServer.once("error", reject);
      targetServer.listen(0, "127.0.0.1", resolve);
    });

    const targetAddress = targetServer.address();

    if (!targetAddress || typeof targetAddress === "string") {
      throw new Error("Popup target-server did not bind TCP");
    }

    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: `http://127.0.0.1:${targetAddress.port}/`,
      allowedTargetHosts: ["127.0.0.1"],
    });

    try {
      await owner.start();

      const page = owner.page();
      const context = page.context();

      const popupPromise = context.waitForEvent("page", {
        timeout: 3000,
      });

      await page.locator("#open-popup").click();

      const popup = await popupPromise;

      await popup.waitForLoadState("domcontentloaded").catch(() => undefined);
      await page.evaluate(
        () => new Promise((resolve) => setTimeout(resolve, 200)),
      );

      expect(sidePortRequests).toBe(0);
    } finally {
      await owner.stop();

      await Promise.all([
        new Promise<void>((resolve, reject) => {
          targetServer.close((error) => (error ? reject(error) : resolve()));
        }),
        new Promise<void>((resolve, reject) => {
          sideServer.close((error) => (error ? reject(error) : resolve()));
        }),
      ]);
    }
  }, 15000);

  it("blocks WebSocket connections to a non-target port", async () => {
    let sidePortUpgrades = 0;

    const sideServer: Server = createServer();

    sideServer.on("upgrade", (_req, socket) => {
      sidePortUpgrades += 1;
      socket.destroy();
    });

    await new Promise<void>((resolve, reject) => {
      sideServer.once("error", reject);
      sideServer.listen(0, "127.0.0.1", resolve);
    });

    const sideAddress = sideServer.address();

    if (!sideAddress || typeof sideAddress === "string") {
      await new Promise<void>((resolve) => sideServer.close(() => resolve()));
      throw new Error("WebSocket side-server did not bind TCP");
    }

    const targetServer: Server = createServer((_req, res) => {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(
        "<!doctype html><html><body>WebSocket boundary test</body></html>",
      );
    });

    await new Promise<void>((resolve, reject) => {
      targetServer.once("error", reject);
      targetServer.listen(0, "127.0.0.1", resolve);
    });

    const targetAddress = targetServer.address();

    if (!targetAddress || typeof targetAddress === "string") {
      await Promise.all([
        new Promise<void>((resolve) => targetServer.close(() => resolve())),
        new Promise<void>((resolve) => sideServer.close(() => resolve())),
      ]);
      throw new Error("WebSocket target-server did not bind TCP");
    }

    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: `http://127.0.0.1:${targetAddress.port}/`,
      allowedTargetHosts: ["127.0.0.1"],
    });

    try {
      await owner.start();

      const page = owner.page();

      await page.evaluate((url) => {
        const socket = new WebSocket(url);
        socket.addEventListener("open", () => socket.close());
      }, `ws://127.0.0.1:${sideAddress.port}/socket`);

      await page.evaluate(
        () => new Promise((resolve) => setTimeout(resolve, 500)),
      );

      expect(sidePortUpgrades).toBe(0);
    } finally {
      await owner.stop();

      await Promise.all([
        new Promise<void>((resolve, reject) => {
          targetServer.close((error) => (error ? reject(error) : resolve()));
        }),
        new Promise<void>((resolve, reject) => {
          sideServer.close((error) => (error ? reject(error) : resolve()));
        }),
      ]);
    }
  }, 15000);

  it("allows WebSocket connections to the target origin", async () => {
    const targetServer: Server = createServer((_req, res) => {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end("<!doctype html><html><body>WebSocket test</body></html>");
    });

    targetServer.on("upgrade", (req, socket) => {
      const key = req.headers["sec-websocket-key"];

      if (!key) {
        socket.destroy();
        return;
      }

      const accept = createHash("sha1")
        .update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
        .digest("base64");

      socket.write(
        [
          "HTTP/1.1 101 Switching Protocols",
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Accept: ${accept}`,
          "",
          "",
        ].join("\r\n"),
      );

      socket.on("data", () => socket.destroy());
    });

    await new Promise<void>((resolve, reject) => {
      targetServer.once("error", reject);
      targetServer.listen(0, "127.0.0.1", resolve);
    });

    const address = targetServer.address();

    if (!address || typeof address === "string") {
      await new Promise<void>((resolve) => targetServer.close(() => resolve()));
      throw new Error("WebSocket target-server did not bind TCP");
    }

    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: `http://127.0.0.1:${address.port}/`,
      allowedTargetHosts: ["127.0.0.1"],
    });

    try {
      await owner.start();

      const opened = await owner.page().evaluate((url) => {
        return new Promise<boolean>((resolve) => {
          const socket = new WebSocket(url);
          const timeout = setTimeout(() => {
            socket.close();
            resolve(false);
          }, 3000);

          socket.addEventListener("open", () => {
            clearTimeout(timeout);
            socket.close();
            resolve(true);
          });

          socket.addEventListener("error", () => {
            clearTimeout(timeout);
            resolve(false);
          });
        });
      }, `ws://127.0.0.1:${address.port}/socket`);

      expect(opened).toBe(true);
    } finally {
      await owner.stop();

      await new Promise<void>((resolve, reject) => {
        targetServer.close((error) => (error ? reject(error) : resolve()));
      });
    }
  }, 15000);

  it("rejects a target hostname outside the explicit allowlist before launch", async () => {
    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: "https://mysticos.example.test/",
      allowedTargetHosts: ["approved.example.test"],
    });

    await expect(owner.start()).rejects.toThrow(
      "PLAYWRIGHT_TARGET_HOST_NOT_ALLOWLISTED",
    );
  });

  it("bounds page cleanup when page.close never settles", async () => {
    const target = await startLocalServer();

    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: target.url,
      allowedTargetHosts: ["127.0.0.1"],
    });

    const originalLaunch = chromium.launch.bind(chromium);
    let launchedBrowser: Browser | undefined;

    const launchSpy = vi
      .spyOn(chromium, "launch")
      .mockImplementation(async (options) => {
        launchedBrowser = await originalLaunch(options);
        return launchedBrowser;
      });

    let releasePageClose!: () => void;

    const pageCloseGate = new Promise<void>((resolve) => {
      releasePageClose = resolve;
    });

    let stopPromise: Promise<void> | undefined;

    try {
      await owner.start();

      const page = owner.page();

      const pageCloseSpy = vi
        .spyOn(page, "close")
        .mockImplementation(() => pageCloseGate);

      stopPromise = owner.stop();

      const stopSettled = await Promise.race([
        stopPromise.then(() => true),
        new Promise<boolean>((resolve) =>
          setTimeout(() => resolve(false), 1500),
        ),
      ]);

      expect(pageCloseSpy).toHaveBeenCalledTimes(1);
      expect(stopSettled).toBe(true);
      expect(launchedBrowser?.isConnected()).toBe(false);
    } finally {
      releasePageClose();

      if (stopPromise) {
        await stopPromise.catch(() => undefined);
      }

      launchSpy.mockRestore();

      if (launchedBrowser?.isConnected()) {
        await launchedBrowser.close().catch(() => undefined);
      }

      await target.close();
    }
  }, 15000);

  it("closes the owned BrowserContext before closing the browser", async () => {
    const target = await startLocalServer();
    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: target.url,
      allowedTargetHosts: ["127.0.0.1"],
    });
    const closeOrder: string[] = [];
    try {
      await owner.start();
      const page = owner.page();
      const context = page.context();
      const browser = context.browser();
      if (!browser) throw new Error("TEST_BROWSER_NOT_CAPTURED");

      const originalContextClose = context.close.bind(context);
      const originalBrowserClose = browser.close.bind(browser);
      vi.spyOn(context, "close").mockImplementation(async () => {
        closeOrder.push("context");
        await originalContextClose();
      });
      vi.spyOn(browser, "close").mockImplementation(async () => {
        closeOrder.push("browser");
        await originalBrowserClose();
      });

      await owner.stop();
      expect(closeOrder).toEqual(["context", "browser"]);
      expect(browser.isConnected()).toBe(false);
    } finally {
      await owner.stop().catch(() => undefined);
      await target.close();
    }
  }, 15000);

  it("preserves browser ownership and retries after browser.close fails", async () => {
    const target = await startLocalServer();

    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: target.url,
      allowedTargetHosts: ["127.0.0.1"],
    });

    const originalLaunch = chromium.launch.bind(chromium);
    let launchedBrowser: Browser | undefined;

    const launchSpy = vi
      .spyOn(chromium, "launch")
      .mockImplementation(async (options) => {
        launchedBrowser = await originalLaunch(options);
        return launchedBrowser;
      });

    try {
      await owner.start();

      const browser = launchedBrowser;

      expect(browser).toBeDefined();

      if (!browser) {
        throw new Error("TEST_BROWSER_NOT_CAPTURED");
      }

      const originalClose = browser.close.bind(browser);

      const closeSpy = vi
        .spyOn(browser, "close")
        .mockRejectedValueOnce(new Error("TEST_BROWSER_CLOSE_FAILURE"))
        .mockImplementationOnce(originalClose);

      await expect(owner.stop()).rejects.toThrow();

      expect(closeSpy).toHaveBeenCalledTimes(1);
      expect(browser.isConnected()).toBe(true);

      await owner.stop();

      expect(closeSpy).toHaveBeenCalledTimes(2);
      expect(browser.isConnected()).toBe(false);
    } finally {
      launchSpy.mockRestore();

      if (launchedBrowser?.isConnected()) {
        await launchedBrowser.close().catch(() => undefined);
      }

      await target.close();
    }
  }, 15000);

  it("shares a browser.close operation that completes after the 15-second timeout", async () => {
    const target = await startLocalServer();

    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: target.url,
      allowedTargetHosts: ["127.0.0.1"],
    });

    const originalLaunch = chromium.launch.bind(chromium);
    let launchedBrowser: Browser | undefined;

    const launchSpy = vi
      .spyOn(chromium, "launch")
      .mockImplementation(async (options) => {
        launchedBrowser = await originalLaunch(options);
        return launchedBrowser;
      });

    let releaseBrowserClose!: () => void;
    let notifyBrowserCloseStarted!: () => void;

    const browserCloseGate = new Promise<void>((resolve) => {
      releaseBrowserClose = resolve;
    });

    const browserCloseStarted = new Promise<void>((resolve) => {
      notifyBrowserCloseStarted = resolve;
    });

    let firstStop: Promise<void> | undefined;
    let secondStop: Promise<void> | undefined;

    try {
      await owner.start();

      const browser = launchedBrowser;

      expect(browser).toBeDefined();

      if (!browser) {
        throw new Error("TEST_BROWSER_NOT_CAPTURED");
      }

      const originalClose = browser.close.bind(browser);

      const closeSpy = vi
        .spyOn(browser, "close")
        .mockImplementation(async () => {
          notifyBrowserCloseStarted();
          await browserCloseGate;
          await originalClose();
        });

      // First cleanup starts browser.close(), then its 15-second wait expires.
      firstStop = owner.stop();

      await browserCloseStarted;

      await expect(firstStop).rejects.toThrow(
        "PLAYWRIGHT_BROWSER_CLOSE_TIMEOUT_AFTER_15000MS",
      );

      expect(closeSpy).toHaveBeenCalledTimes(1);
      expect(browser.isConnected()).toBe(true);

      // A second cleanup must share the still-running close operation.
      secondStop = owner.stop();

      // Give the second caller an opportunity to enter cleanup.
      await new Promise<void>((resolve) => setTimeout(resolve, 50));

      expect(closeSpy).toHaveBeenCalledTimes(1);
      expect(browser.isConnected()).toBe(true);

      // The original browser.close() now completes, after the first timeout.
      releaseBrowserClose();

      await secondStop;

      expect(closeSpy).toHaveBeenCalledTimes(1);
      expect(browser.isConnected()).toBe(false);
    } finally {
      // Prevent a failed assertion from leaving the mocked close blocked.
      releaseBrowserClose();

      if (secondStop) {
        await secondStop.catch(() => undefined);
      }

      if (firstStop) {
        await firstStop.catch(() => undefined);
      }

      launchSpy.mockRestore();

      if (launchedBrowser?.isConnected()) {
        await launchedBrowser.close().catch(() => undefined);
      }

      await owner.stop().catch(() => undefined);
      await target.close();
    }
  }, 45000);

  it("serializes concurrent start calls into one browser launch", async () => {
    const target = await startLocalServer();

    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: target.url,
      allowedTargetHosts: ["127.0.0.1"],
    });

    const originalLaunch = chromium.launch.bind(chromium);
    let launchPromise: Promise<Browser> | undefined;

    const launchSpy = vi
      .spyOn(chromium, "launch")
      .mockImplementation((options) => {
        launchPromise ??= originalLaunch(options);
        return launchPromise;
      });

    try {
      await Promise.all([owner.start(), owner.start()]);

      expect(launchSpy).toHaveBeenCalledTimes(1);
      expect(owner.page()).toBeDefined();
    } finally {
      await owner.stop();
      launchSpy.mockRestore();
      await target.close();
    }
  }, 20000);

  it("cancels startup and closes a browser launched after stop was requested", async () => {
    const target = await startLocalServer();

    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: target.url,
      allowedTargetHosts: ["127.0.0.1"],
    });

    const originalLaunch = chromium.launch.bind(chromium);

    let releaseLaunch!: () => void;
    let notifyLaunchStarted!: () => void;

    const launchGate = new Promise<void>((resolve) => {
      releaseLaunch = resolve;
    });

    const launchStarted = new Promise<void>((resolve) => {
      notifyLaunchStarted = resolve;
    });

    const launchSpy = vi
      .spyOn(chromium, "launch")
      .mockImplementation(async (options) => {
        notifyLaunchStarted();
        await launchGate;
        return originalLaunch(options);
      });

    const startPromise = owner.start();

    try {
      await launchStarted;

      const stopPromise = owner.stop();

      releaseLaunch();

      await expect(startPromise).rejects.toThrow(
        "PLAYWRIGHT_START_CANCELLED",
      );

      await stopPromise;

      expect(() => owner.page()).toThrow(
        "REAL_BROWSER_RUNTIME_NOT_STARTED",
      );
    } finally {
      releaseLaunch();
      await owner.stop().catch(() => undefined);
      launchSpy.mockRestore();
      await target.close();
    }
  }, 20000);
});