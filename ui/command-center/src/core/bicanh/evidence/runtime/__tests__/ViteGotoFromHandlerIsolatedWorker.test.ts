
import { describe, expect, it } from "vitest";
import { chromium } from "playwright";
import { createServer, type Plugin } from "vite";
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
            plugin.name === "mysticos-council-code-evidence"
          ),
      );

      const diagnosticPlugin: Plugin = {
        name: "mysticos-vite-goto-diagnostic",

        configureServer(server) {
          server.middlewares.use(
            "/__diagnostic/goto",
            async (_req, res) => {
              let browser:
                | Awaited<ReturnType<typeof chromium.launch>>
                | undefined;

              try {
                browser = await chromium.launch({
                  headless: true,
                });

                const context = await browser.newContext();
                const page = await context.newPage();

                const response = await page.goto(
                  `http://${host}:${browserPort}/`,
                  {
                    waitUntil: "commit",
                    timeout: 3000,
                  },
                );

                if (!response || !response.ok()) {
                  throw new Error(
                    `Browser navigation failed: HTTP ${response?.status() ?? "no response"}`,
                  );
                }

                res.statusCode = 200;
                res.end("OK");
              } catch (error) {
                if (!res.headersSent) {
                  res.statusCode = 500;
                  res.end(
                    error instanceof Error
                      ? error.message
                      : String(error),
                  );
                }
              } finally {
                await browser?.close().catch(() => undefined);
              }
            },
          );
        },
      };

      const apiServer = await createServer({
        ...viteConfig,
        plugins: [
          diagnosticPlugin,
          ...(viteConfig.plugins ?? []),
        ],
        server: {
          ...(viteConfig.server ?? {}),
          host,
          port: apiPort,
          strictPort: true,
        },
      });

      let browserServer:
        | Awaited<ReturnType<typeof createServer>>
        | undefined;

      try {
        browserServer = await createServer({
          ...viteConfig,
          plugins: browserPlugins,
          server: {
            ...(viteConfig.server ?? {}),
            host,
            port: browserPort,
            strictPort: true,
          },
        });

        await apiServer.listen();
        await browserServer.listen();

        const response = await fetch(
          `http://${host}:${apiPort}/__diagnostic/goto`,
          {
            signal: AbortSignal.timeout(15000),
          },
        );

        const responseBody = await response.text();

        expect(response.status).toBe(200);
        expect(responseBody).toBe("OK");
      } finally {
        await browserServer?.close();
        await apiServer.close();
      }
    },
    30000,
  );
});
