import { chromium } from "playwright";

const browser =
  await chromium.launch({
    headless: true,
  });

const page =
  await browser.newPage({
    viewport: {
      width: 1440,
      height: 1000,
    },
  });

try {

  await page.goto(
    "http://localhost:5174/",
    {
      waitUntil:
        "networkidle",
    },
  );


  await page.locator("h2").first().waitFor({
    state: "attached",
    timeout: 15000,
  });


  await page.waitForTimeout(
    2000,
  );


  const snapshot =
    await page.evaluate(() => {

      if (
        !window
          .__MYSTICOS_COUNCIL_GET_DASHBOARD_SNAPSHOT__
      ) {

        throw new Error(
          "Council dashboard snapshot bridge is not available",
        );

      }


      return window
        .__MYSTICOS_COUNCIL_GET_DASHBOARD_SNAPSHOT__();

    });


  console.log(
    "=== COUNCIL GET_DASHBOARD_SNAPSHOT ===",
  );


  console.log(
    JSON.stringify(
      snapshot,
      null,
      2,
    ),
  );


  if (!snapshot) {

    throw new Error(
      "Council dashboard snapshot returned null",
    );

  }


  if (
    snapshot.elements.length === 0
  ) {

    throw new Error(
      "Council dashboard snapshot contains no observable elements",
    );

  }


  if (
    snapshot.headings.length === 0
  ) {

    throw new Error(
      "Council dashboard snapshot contains no headings",
    );

  }


  const requiredHeadings = [
    "CONSTITUTION DECISION",
    "AUTONOMOUS COMMAND INTELLIGENCE",
  ];


  for (
    const heading of requiredHeadings
  ) {

    if (
      !snapshot.headings.includes(
        heading,
      )
    ) {

      throw new Error(
        `Council dashboard snapshot does not contain required heading: ${heading}`,
      );

    }

  }


  if (
    !snapshot.visibleText.includes(
      "Runtime observation and intelligence insights",
    )
  ) {

    throw new Error(
      "Council dashboard snapshot does not contain current runtime intelligence text",
    );

  }


  if (
    snapshot.counts.interactive < 1
  ) {

    throw new Error(
      "Council dashboard snapshot contains no interactive elements",
    );

  }


  console.log(
    "=== COUNCIL DASHBOARD SNAPSHOT VERIFIED ===",
  );

} finally {

  await browser.close();

}
