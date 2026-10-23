import { describe, expect, it } from "vitest";
import { chromium } from "playwright";
import { createServer } from "vite";
import viteConfig from "../../../../../../vite.config";

describe("Two Vite servers Playwright isolated worker", () => {
  it("creates a Playwright page after both Vite servers start", async () => {
    console.log("=== TWO VITE: SERVER 5173 CREATE START ===");

    const server = await createServer({
      ...viteConfig,
      server: {
        ...(viteConfig.server ?? {}),
        host: "127.0.0.1",
        port: 5181,
        strictPort: true,
      },
    });

    console.log("=== TWO VITE: SERVER 5173 CREATE COMPLETE ===");

    const browserPlugins = (viteConfig.plugins ?? []).filter(
      (plugin) =>
        !(
          typeof plugin === "object" &&
          plugin !== null &&
          !Array.isArray(plugin) &&
          "name" in plugin &&
          plugin.name === "mysticos-council-code-evidence"
        ),
    );

    console.log("=== TWO VITE: SERVER 5174 CREATE START ===");

    const browserServer = await createServer({
      ...viteConfig,
      plugins: browserPlugins,
      server: {
        ...(viteConfig.server ?? {}),
        host: "127.0.0.1",
        port: 5182,
        strictPort: true,
      },
    });

    console.log("=== TWO VITE: SERVER 5174 CREATE COMPLETE ===");

    try {
      await server.listen();

      console.log("=== TWO VITE: SERVER 5173 LISTEN COMPLETE ===");

      await browserServer.listen();

      console.log("=== TWO VITE: SERVER 5174 LISTEN COMPLETE ===");

      const response5173 = await fetch(
        "http://127.0.0.1:5181/",
        { signal: AbortSignal.timeout(5000) },
      );

      const response5174 = await fetch(
        "http://127.0.0.1:5182/",
        { signal: AbortSignal.timeout(5000) },
      );

      console.log("=== TWO VITE: FETCH COMPLETE ===", {
        status5173: response5173.status,
        status5174: response5174.status,
      });

      console.log("=== TWO VITE: PLAYWRIGHT LAUNCH START ===");

      const browser = await chromium.launch({
        headless: true,
      });

      console.log("=== TWO VITE: PLAYWRIGHT LAUNCH COMPLETE ===");

      const page = await browser.newPage();

      console.log("=== TWO VITE: NEW PAGE COMPLETE ===");

      expect(page).toBeTruthy();

      await browser.close();

      console.log("=== TWO VITE: BROWSER CLOSE COMPLETE ===");
    } finally {
      console.log("=== TWO VITE: CLOSE START ===");

      await browserServer.close();
      await server.close();

      console.log("=== TWO VITE: CLOSE COMPLETE ===");
    }
  }, 60000);
});
