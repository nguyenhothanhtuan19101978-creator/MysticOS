import { describe, expect, it } from "vitest";
import { chromium } from "playwright";
import { createServer } from "vite";
import viteConfig from "../../../../../../vite.config";

describe("Vite Playwright DOMContentLoaded diagnostic", () => {
  it(
    "reaches domcontentloaded against a separate Vite server",
    async () => {
      const host = "127.0.0.1";
      const port = 5193;

      const browserPlugins = (
        viteConfig.plugins ?? []
      ).filter(
        (plugin) =>
          !(
            typeof plugin === "object" &&
            plugin !== null &&
            !Array.isArray(plugin) &&
            "name" in plugin &&
            plugin.name === "mysticos-council-code-evidence"
          ),
      );

      const server = await createServer({
        ...viteConfig,
        plugins: browserPlugins,
        server: {
          ...(viteConfig.server ?? {}),
          host,
          port,
          strictPort: true,
        },
      });

      await server.listen();

      const browser = await chromium.launch({
        headless: true,
      });

      try {
        const context = await browser.newContext();
        const page = await context.newPage();

        page.on("request", (request) => {
          console.log("=== DOM REQUEST ===", request.url());
        });

        page.on("response", (response) => {
          console.log(
            "=== DOM RESPONSE ===",
            response.status(),
            response.url(),
          );
        });

        page.on("requestfailed", (request) => {
          console.log(
            "=== DOM REQUEST FAILED ===",
            request.url(),
            request.failure(),
          );
        });

        page.on("pageerror", (error) => {
          console.log(
            "=== DOM PAGE ERROR ===",
            error.message,
          );
        });

        const targetUrl =
          `http://${host}:${port}/`;

        console.log(
          "=== DOM GOTO START ===",
          targetUrl,
        );

        const gotoStartedAt = Date.now();

        const response = await page.goto(
          targetUrl,
          {
            waitUntil: "commit",
            timeout: 5000,
          },
        );

        console.log(
          "=== DOM GOTO COMPLETE ===",
          {
            elapsedMs: Date.now() - gotoStartedAt,
            status: response?.status(),
            url: page.url(),
          },
        );

        console.log(
          "=== DOMCONTENTLOADED WAIT START ===",
        );

        await page.waitForLoadState(
          "domcontentloaded",
          {
            timeout: 5000,
          },
        );

        console.log(
          "=== DOMCONTENTLOADED WAIT COMPLETE ===",
          {
            elapsedMs: Date.now() - gotoStartedAt,
            url: page.url(),
          },
        );

        expect(page.url()).toBe(targetUrl);
      } finally {
        await browser.close();
        await server.close();
      }
    },
    15000,
  );
});
