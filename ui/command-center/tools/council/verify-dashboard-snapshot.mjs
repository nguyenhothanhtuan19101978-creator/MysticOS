import { chromium } from "playwright";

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
  await page.goto("http://localhost:5174/", {
    waitUntil: "networkidle",
  });

  await page.waitForTimeout(2000);

  const snapshot = await page.evaluate(() => {
    const clean = (value) =>
      (value ?? "")
        .replace(/\s+/g, " ")
        .trim();

    const elements = [
      ...document.querySelectorAll(
        "h1,h2,h3,h4,h5,h6,p,button,a,input,textarea,select,[role='button'],[role='status'],[aria-label]",
      ),
    ]
      .map((element) => ({
        tag: element.tagName.toLowerCase(),
        text: clean(
          element.textContent ||
          element.getAttribute("aria-label") ||
          element.value,
        ),
      }))
      .filter((element) => element.text);

    const headings =
      elements
        .filter((element) =>
          /^h[1-6]$/.test(element.tag),
        )
        .map((element) => element.text);

    return {
      visibleText:
        clean(
          elements
            .map((element) => element.text)
            .join("\n"),
        ),

      headings,

      counts: {
        headings:
          headings.length,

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
    "=== GET_DASHBOARD_SNAPSHOT LIVE PROOF ===",
  );

  console.log(
    JSON.stringify(
      snapshot,
      null,
      2,
    ),
  );

  if (snapshot.counts.totalElements <= 0) {
    throw new Error(
      "GET_DASHBOARD_SNAPSHOT returned no observable dashboard elements",
    );
  }

  if (
    !snapshot.visibleText.includes(
      "MYSTIC REALITY",
    )
  ) {
    throw new Error(
      "Dashboard snapshot does not contain MYSTIC REALITY",
    );
  }

} finally {
  await browser.close();
}