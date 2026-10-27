import { createServer, type Server } from "node:http";
import { describe, expect, it } from "vitest";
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

  it("rejects a target hostname outside the explicit allowlist before launch", async () => {
    const owner = new PlaywrightBrowserRuntimeOwner({
      targetUrl: "https://mysticos.example.test/",
      allowedTargetHosts: ["approved.example.test"],
    });

    await expect(owner.start()).rejects.toThrow(
      "PLAYWRIGHT_TARGET_HOST_NOT_ALLOWLISTED",
    );
  });
});
