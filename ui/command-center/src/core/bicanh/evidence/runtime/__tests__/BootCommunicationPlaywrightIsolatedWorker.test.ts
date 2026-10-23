import { describe, expect, it } from "vitest";
import { chromium } from "playwright";
import { createServer } from "vite";
import viteConfig from "../../../../../../vite.config";
import { bootCommunication } from "../../../../../../src/core/kernel/boot/bootCommunication.js";

describe("BootCommunication + two Vite + Playwright", () => {
  it("creates a Playwright page after bootCommunication", async () => {
    console.log("=== BOOT TEST: SERVER 5173 CREATE ===");
    const server = await createServer({
      ...viteConfig,
      server: {
        ...(viteConfig.server ?? {}),
        host: "127.0.0.1",
        port: 5183,
        strictPort: true,
      },
    });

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

    console.log("=== BOOT TEST: SERVER 5174 CREATE ===");
    const browserServer = await createServer({
      ...viteConfig,
      plugins: browserPlugins,
      server: {
        ...(viteConfig.server ?? {}),
        host: "127.0.0.1",
        port: 5184,
        strictPort: true,
      },
    });

    try {
      await server.listen();
      console.log("=== BOOT TEST: SERVER 5183 LISTEN ===");

      await browserServer.listen();
      console.log("=== BOOT TEST: SERVER 5184 LISTEN ===");

      console.log("=== BOOT TEST: BOOT COMMUNICATION START ===");
      await bootCommunication();
      console.log("=== BOOT TEST: BOOT COMMUNICATION COMPLETE ===");

      console.log("=== BOOT TEST: PLAYWRIGHT LAUNCH START ===");
      const browser = await chromium.launch({ headless: true });
      console.log("=== BOOT TEST: PLAYWRIGHT LAUNCH COMPLETE ===");

      console.log("=== BOOT TEST: NEW PAGE START ===");
      const page = await browser.newPage();
      console.log("=== BOOT TEST: NEW PAGE COMPLETE ===");

      expect(page).toBeTruthy();

      await browser.close();
      console.log("=== BOOT TEST: BROWSER CLOSE COMPLETE ===");
    } finally {
      console.log("=== BOOT TEST: CLOSE SERVERS ===");
      await browserServer.close();
      await server.close();
      console.log("=== BOOT TEST: CLOSE COMPLETE ===");
    }
  }, 30000);
});
