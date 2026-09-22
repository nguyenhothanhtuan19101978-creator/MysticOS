import { describe, expect, it } from "vitest";
import { chromium } from "playwright";

describe("Playwright isolated worker", () => {
  it("launches and creates a page", async () => {
    console.log("=== ISOLATED PLAYWRIGHT LAUNCH START ===");

    const browser = await chromium.launch({
      headless: true,
    });

    console.log("=== ISOLATED PLAYWRIGHT LAUNCH COMPLETE ===");

    const page = await browser.newPage();

    console.log("=== ISOLATED PLAYWRIGHT NEW PAGE COMPLETE ===");

    expect(page).toBeTruthy();

    await browser.close();

    console.log("=== ISOLATED PLAYWRIGHT CLOSE COMPLETE ===");
  }, 15000);
});
