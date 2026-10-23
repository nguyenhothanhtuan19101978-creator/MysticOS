import { describe, expect, it } from "vitest";
import { chromium } from "playwright";
import { createServer } from "vite";
import viteConfig from "../../../../../../vite.config";

describe("Vite goto from handler diagnostic", () => {
  it(
    "opens :5174 from inside a :5173 request handler",
    async () => {
      const host = "127.0.0.1";
      const apiPort = 5190;
      const browserPort = 5191;

      const browserPlugins = (
        viteConfig.plugins ?? []
      ).filter(
        (plugin) =>
          !(
            typeof plugin === "object" &&
            plugin !== null &&
            !Array.isArray(plugin) &&
            "name" in plugin &&
            plugin.name ===
              "mysticos-council-code-evidence"
          ),
      );

      const apiServer =
        await createServer({
          ...viteConfig,
          server: {
            ...(viteConfig.server ?? {}),
            host,
            port: apiPort,
            strictPort: true,
          },
        });

      const browserServer =
        await createServer({
          ...viteConfig,
          plugins: browserPlugins,
          server: {
            ...(viteConfig.server ?? {}),
            host,
            port: browserPort,
            strictPort: true,
          },
        });

      apiServer.middlewares.use(
        "/__diagnostic/goto",
        async (_req, res) => {
          console.log(
            "=== DIAGNOSTIC HANDLER START ===",
          );

          const browser =
            await chromium.launch({
              headless: true,
            });

          console.log(
            "=== DIAGNOSTIC BROWSER LAUNCHED ===",
          );

          const context =
            await browser.newContext();

          const page =
            await context.newPage();

          page.on(
            "request",
            (request) => {
              console.log(
                "=== DIAGNOSTIC REQUEST ===",
                request.url(),
              );
            },
          );

          page.on(
            "response",
            (response) => {
              console.log(
                "=== DIAGNOSTIC RESPONSE ===",
                response.status(),
                response.url(),
              );
            },
          );

          console.log(
            "=== DIAGNOSTIC GOTO START ===",
          );

          try {
            const response =
              await page.goto(
                `http://${host}:${browserPort}/`,
                {
                  waitUntil: "commit",
                  timeout: 3000,
                },
              );

            console.log(
              "=== DIAGNOSTIC GOTO COMPLETE ===",
              {
                status:
                  response?.status(),
                url: page.url(),
              },
            );

            res.statusCode = 200;
            res.end("OK");
          } catch (error) {
            console.log(
              "=== DIAGNOSTIC GOTO ERROR ===",
              {
                message:
                  error instanceof Error
                    ? error.message
                    : String(error),
                url: page.url(),
              },
            );

            res.statusCode = 500;
            res.end(
              error instanceof Error
                ? error.message
                : String(error),
            );
          } finally {
            await browser.close();
          }
        },
      );

      await apiServer.listen();
      await browserServer.listen();

      try {
        const response =
          await fetch(
            `http://${host}:${apiPort}/__diagnostic/goto`,
            {
              signal:
                AbortSignal.timeout(8000),
            },
          );

        expect(response.status).toBe(200);
      } finally {
        await browserServer.close();
        await apiServer.close();
      }
    },
    15000,
  );
});