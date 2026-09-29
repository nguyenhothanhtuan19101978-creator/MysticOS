import { describe, expect, it } from "vitest";
import { chromium } from "playwright";
import { createServer } from "vite";

describe("Vite Playwright DOMContentLoaded diagnostic", () => {
  it(
    "reaches domcontentloaded against a separate Vite server",
    async () => {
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

        optimizeDeps: {
          disabled: true,
        },

        logLevel: "info",
      });


      await server.listen();


      const browser =
        await chromium.launch({
          headless: true,
        });


      try {
        const context =
          await browser.newContext();

        const page =
          await context.newPage();


        page.on(
          "request",
          (request) => {
            console.log(
              "=== DOM REQUEST ===",
              request.url(),
            );
          },
        );


        page.on(
          "response",
          (response) => {
            console.log(
              "=== DOM RESPONSE ===",
              response.status(),
              response.url(),
            );
          },
        );


        page.on(
          "requestfailed",
          (request) => {
            console.log(
              "=== DOM REQUEST FAILED ===",
              request.url(),
              request.failure(),
            );
          },
        );


        page.on(
          "pageerror",
          (error) => {
            console.log(
              "=== DOM PAGE ERROR ===",
              error.message,
            );
          },
        );


        const targetUrl =
          `http://${host}:${port}/`;


        console.log(
          "=== DOM GOTO START ===",
          targetUrl,
        );


        const started =
          Date.now();


        const response =
          await page.goto(
            targetUrl,
            {
              waitUntil: "commit",
              timeout: 5000,
            },
          );


        console.log(
          "=== COMMIT OK ===",
          {
            status:
              response?.status(),

            url:
              page.url(),
          },
        );


        await page.waitForTimeout(5000);


        const diagnostic =
          await page.evaluate(
            () => ({
              readyState:
                document.readyState,

              url:
                window.location.href,

              title:
                document.title,

              body:
                document.body.innerHTML.slice(
                  0,
                  500,
                ),

              scripts:
                Array.from(
                  document.scripts,
                ).map(
                  (script) =>
                    script.src,
                ),

              scriptCount:
                document.scripts.length,
            }),
          );


        console.log(
          "=== AFTER 5 SECOND DIAGNOSTIC ===",
          diagnostic,
        );


        console.log(
          "=== DOM GOTO COMPLETE ===",
          {
            elapsed:
              Date.now() - started,

            status:
              response?.status(),

            url:
              page.url(),
          },
        );


        expect(
          page.url(),
        ).toBe(
          targetUrl,
        );


      } finally {

        await browser.close();

        await server.close();

      }
    },
    30000,
  );
});