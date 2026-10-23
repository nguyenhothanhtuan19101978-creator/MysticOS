const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({
    headless: true,
  });

  const page = await browser.newPage({
    viewport: {
      width: 1440,
      height: 1000,
    },
  });

  page.on("console", msg => {
    console.log("[BROWSER]", msg.type(), msg.text());
  });

  page.on("pageerror", error => {
    console.log("[PAGEERROR]", error.message);
  });

  page.on("requestfailed", request => {
    console.log(
      "[REQUESTFAILED]",
      request.url(),
      request.failure()?.errorText,
    );
  });

  try {
    console.log("[TEST] goto");

    await page.goto("http://localhost:5173/", {
      waitUntil: "domcontentloaded",
      timeout: 15000,
    });

    console.log("[TEST] loaded");

    await page.waitForFunction(
      () =>
        typeof window.__MYSTICOS_COUNCIL_CONSULT__ ===
        "function",
      undefined,
      {
        timeout: 15000,
      },
    );

    console.log("[TEST] CONSULT BRIDGE ONLINE");

    const result = await page.evaluate(
      async () => {
        const consult =
          window.__MYSTICOS_COUNCIL_CONSULT__;

        if (!consult) {
          throw new Error(
            "Council consultation bridge is not available",
          );
        }

        return await consult(
          "Bí C?nh, hãy l?y n?i dung th?t c?a evidence resource: /evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
        );
      },
    );

    console.log(
      "=== LIVE COUNCIL FILE RESULT ===",
    );

    console.log(
      JSON.stringify(
        result,
        null,
        2,
      ),
    );
  } finally {
    await browser.close();
  }
})();
