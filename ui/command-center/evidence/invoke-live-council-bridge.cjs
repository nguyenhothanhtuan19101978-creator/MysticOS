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

  page.on("pageerror", err =>
    console.log("[PAGEERROR]", err.message)
  );

  await page.goto("http://localhost:5173/", {
    waitUntil: "networkidle",
  });

  await page.waitForTimeout(1000);

  const result = await page.evaluate(async () => {
    const consultFn =
      window.__MYSTICOS_COUNCIL_CONSULT__;

    const dashboardFn =
      window.__MYSTICOS_COUNCIL_GET_DASHBOARD_SNAPSHOT__;

    const consult =
      await consultFn(
        "Show the current live dashboard"
      );

    const dashboard =
      await dashboardFn();

    return {
      location: window.location.href,
      title: document.title,

      bridge: {
        consult: typeof consultFn,
        dashboard: typeof dashboardFn,
      },

      consult,
      dashboard,
    };
  });

  console.log(
    "[LIVE-COUNCIL-RESULT]",
    JSON.stringify(result, null, 2)
  );

  await browser.close();
})();
