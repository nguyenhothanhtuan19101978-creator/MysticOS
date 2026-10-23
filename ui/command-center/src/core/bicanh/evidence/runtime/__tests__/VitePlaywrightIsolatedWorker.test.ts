import { describe, expect, it } from "vitest";
import { chromium } from "playwright";
import { createServer } from "vite";
import viteConfig from "../../../../../../vite.config";

describe("Vite Playwright isolated worker", () => {
  it("creates a Playwright page after Vite server starts", async () => {
    console.log("=== VITE ISOLATED: CREATE SERVER START ===");

    const vite = await createServer({
      ...viteConfig,
      server: {
        ...(viteConfig.server ?? {}),
        host: "127.0.0.1",
        port: 5180,
        strictPort: true,
      },
    });

    console.log("=== VITE ISOLATED: CREATE SERVER COMPLETE ===");

    try {
      console.log("=== VITE ISOLATED: LISTEN START ===");

      await vite.listen();

      console.log("=== VITE ISOLATED: LISTEN COMPLETE ===");

      const response = await fetch(
        "http://127.0.0.1:5180/",
        { signal: AbortSignal.timeout(5000) },
      );

      console.log("=== VITE ISOLATED: FETCH COMPLETE ===", {
        status: response.status,
      });

      console.log("=== VITE ISOLATED: PLAYWRIGHT LAUNCH START ===");

      const browser = await chromium.launch({
        headless: true,
      });

      console.log("=== VITE ISOLATED: PLAYWRIGHT LAUNCH COMPLETE ===");

      const page = await browser.newPage();

      console.log("=== VITE ISOLATED: NEW PAGE COMPLETE ===");

      expect(page).toBeTruthy();

      await browser.close();

      console.log("=== VITE ISOLATED: BROWSER CLOSE COMPLETE ===");
    } finally {
      console.log("=== VITE ISOLATED: VITE CLOSE START ===");

      await vite.close();

      console.log("=== VITE ISOLATED: VITE CLOSE COMPLETE ===");
    }
  }, 30000);
});
