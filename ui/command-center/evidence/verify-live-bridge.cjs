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

  page.on("pageerror", err => {
    console.log("[PAGEERROR]", err.message);
  });

  await page.goto("http://localhost:5173/", {
    waitUntil: "networkidle",
  });

  await page.waitForTimeout(1000);

  const result = await page.evaluate(async () => {
    const bridge = window.__MYSTICOS__ ?? window.mysticos ?? window;

    const consult =
      typeof bridge.consult === "function"
        ? await bridge.consult()
        : null;

    const dashboard =
      typeof bridge.dashboard === "function"
        ? await bridge.dashboard()
        : null;

    return {
      location: window.location.href,
      title: document.title,

      bridge: {
        consult: typeof bridge.consult,
        dashboard: typeof bridge.dashboard,
      },

      consult,
      dashboard,

      dom: {
        spatialShell:
          !!document.querySelector(
            '[data-mysticos-spatial-shell="true"]'
          ),

        reality3d:
          !!document.querySelector(
            '[data-reality-3d-surface="true"]'
          ),

        commandSurface:
          !!document.querySelector(
            '[data-command-surface="true"]'
          ),

        bodyLength: document.body.innerHTML.length,
      },
    };
  });

  console.log(
    "[RESULT]",
    JSON.stringify(result, null, 2)
  );

  await browser.close();
})();
