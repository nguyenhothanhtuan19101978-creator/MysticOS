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

await page.getByText("MYSTIC REALITY", {
  exact: true,
}).waitFor({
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
    !snapshot.visibleText.includes(
      "MYSTIC REALITY",
    )
  ) {

    throw new Error(
      "Council dashboard snapshot does not contain MYSTIC REALITY",
    );

  }


  if (
    !snapshot.visibleText.includes(
      "REALITY HEALTH",
    )
  ) {

    throw new Error(
      "Council dashboard snapshot does not contain REALITY HEALTH",
    );

  }


  console.log(
    "=== COUNCIL DASHBOARD SNAPSHOT VERIFIED ===",
  );

} finally {

  await browser.close();

}