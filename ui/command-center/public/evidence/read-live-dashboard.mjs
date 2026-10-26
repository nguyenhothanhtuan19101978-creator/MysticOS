import { chromium } from "playwright";

const url = "http://localhost:5174/";

const browser = await chromium.launch({
  headless: true,
});

const page = await browser.newPage({
  viewport: {
    width: 1440,
    height: 1000,
  },
});

try {
  await page.goto(url, {
    waitUntil: "networkidle",
  });

  await page.waitForTimeout(2000);

  const snapshot = await page.evaluate(() => {
    const clean = (value) =>
      (value ?? "")
        .replace(/\s+/g, " ")
        .trim();

    const visible = (element) => {
      const style =
        window.getComputedStyle(element);

      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        Number(style.opacity) !== 0
      );
    };

    const elements = [
      ...document.querySelectorAll(
        "h1,h2,h3,h4,h5,h6,p,button,a,input,textarea,select,[role='button'],[role='status'],[aria-label]",
      ),
    ]
      .filter(visible)
      .map((element) => ({
        tag: element.tagName.toLowerCase(),
        text: clean(
          element.textContent ||
          element.getAttribute("aria-label") ||
          element.value,
        ),
        role:
          element.getAttribute("role") ?? undefined,
      }))
      .filter((element) => element.text);

    const headings =
      elements
        .filter((element) =>
          /^h[1-6]$/.test(element.tag),
        )
        .map((element) => element.text);

    return {
      capturedAt: new Date().toISOString(),

      source: {
        url: window.location.href,
        title: document.title,
        route: window.location.pathname,
      },

      visibleText: clean(
        elements
          .map((element) => element.text)
          .join("\n"),
      ),

      headings,

      elements,

      counts: {
        headings: headings.length,
        interactive:
          elements.filter((element) =>
            [
              "button",
              "a",
              "input",
            ].includes(element.tag),
          ).length,
        totalElements:
          elements.length,
      },
    };
  });

  console.log(
    "=== COUNCIL LIVE DASHBOARD ===",
  );

  console.log(
    JSON.stringify(
      snapshot,
      null,
      2,
    ),
  );

} finally {
  await browser.close();
}
