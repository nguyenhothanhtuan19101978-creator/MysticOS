import { describe, expect, it } from "vitest";
import { chromium } from "playwright";
import { createServer } from "vite";

describe("Vite Playwright DOMContentLoaded diagnostic", () => {
  it("reaches domcontentloaded against a separate Vite server", async () => {
    const host = "127.0.0.1";
    const port = 5193;

    const server = await createServer({
      root: process.cwd(),

      server: {
        host,
        port,
        strictPort: true,
        hmr: false,
      },

      logLevel: "info",
    });

    await server.listen();

    const browser = await chromium.launch({
      headless: true,
    });

    try {
      const context = await browser.newContext();

      const page = await context.newPage();
      const pageErrors: string[] = [];

      page.on("console", (message) => {
        console.log("=== BROWSER CONSOLE ===", message.type(), message.text());
      });

      page.on("response", async (response) => {
        if (
          response.url().includes("/src/main.tsx") ||
          response.url().includes("/src/App.tsx") ||
          response.url().includes("MysticOSApplicationBootstrap")
        ) {
          console.log(
            "=== MODULE RESPONSE ===",
            response.status(),
            response.url(),
          );

          if (response.ok()) {
            const body = await response.text();

            console.log(
              "=== MODULE MARKERS ===",
              response.url(),
              body
                .split("\n")
                .filter((line) =>
                  /MAIN MODULE LOADED|START ENTER|BEFORE APP IMPORT|AFTER APP IMPORT|BOOTSTRAP|RENDER FINISHED|jsxDEV|createRoot/.test(
                    line,
                  ),
                )
                .slice(0, 30),
            );
          }
        }
      });
      page.on("request", (request) => {
        console.log("=== DOM REQUEST ===", request.url());
      });

      page.on("response", (response) => {
        console.log("=== DOM RESPONSE ===", response.status(), response.url());
      });

      page.on("requestfailed", (request) => {
        console.log(
          "=== DOM REQUEST FAILED ===",
          request.url(),
          request.failure(),
        );
      });

      page.on("pageerror", (error) => {
        pageErrors.push(error.message);

        console.log("=== DOM PAGE ERROR ===", error.message);
      });

      const targetUrl = `http://${host}:${port}/`;

      console.log("=== DOM GOTO START ===", targetUrl);

      const started = Date.now();

      const navigationStarted = Date.now();

      const response = await page.goto(targetUrl, {
        waitUntil: "commit",
        timeout: 5000,
      });

      console.log("=== COMMIT TIMING ===", {
        elapsedMs: Date.now() - navigationStarted,
        status: response?.status(),
        url: page.url(),
      });

      console.log("=== COMMIT OK ===", {
        status: response?.status(),

        url: page.url(),
      });

      console.log(
        "=== PENDING REQUESTS ===",
        await page.evaluate(() => ({
          readyState: document.readyState,
          resources: performance
            .getEntriesByType("resource")
            .filter((entry) => entry.name.includes("/src/"))
            .map((entry) => ({
              name: entry.name,
              duration: Math.round(entry.duration),
              transferSize:
                "transferSize" in entry
                  ? (entry as PerformanceResourceTiming).transferSize
                  : undefined,
            })),
        })),
      );

      await page.waitForSelector('[data-mysticos-spatial-shell="true"]', {
        timeout: 15000,
      });

      const diagnostic = await page.evaluate(() => ({
        readyState: document.readyState,

        url: window.location.href,

        title: document.title,

        body: document.body.innerHTML.slice(0, 500),

        scripts: Array.from(document.scripts).map((script) => script.src),

        scriptCount: document.scripts.length,
      }));

      console.log("=== AFTER 5 SECOND DIAGNOSTIC ===", diagnostic);

      console.log("=== DOM GOTO COMPLETE ===", {
        elapsed: Date.now() - started,

        status: response?.status(),

        url: page.url(),
      });

      expect(page.url()).toBe(targetUrl);
      expect(
        pageErrors,
        `Browser JavaScript errors:\n${pageErrors.join("\n")}`,
      ).toEqual([]);
    } finally {
      await browser.close();

      await server.close();
    }
  }, 30000);
});
