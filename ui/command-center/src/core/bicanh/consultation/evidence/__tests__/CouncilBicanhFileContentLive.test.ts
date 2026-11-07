import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from "vitest";

import {
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "../../../../../test/e2e/ViteE2ERuntime";


import {
  chromium,
  type Browser,
} from "playwright";

type CouncilConsultResult = {
  source: string;
  answer: string;
};

type CouncilConsultWindow = Window & {
  __MYSTICOS_COUNCIL_CONSULT__?: (
    ...args: unknown[]
  ) => CouncilConsultResult | Promise<CouncilConsultResult>;
};
let browser: Browser | null = null;
describe(
  "MCK-BI-CANH-CONSULTATION-015 â€” Council live file content retrieval",
  () => {
    beforeAll(async () => {
      await startViteE2ERuntime();
    });

    afterAll(async () => {
  try {
    if (browser) {
      await browser.close();
      browser = null;
    }
  } finally {
    await stopViteE2ERuntime();
  }
});

    it(
      "retrieves real evidence file content through GET_FILE_EVIDENCE",
      async () => {


        console.log(
          "=== TEST START ===",
        );



        browser = await chromium.launch({
  headless: true,
});
const activeBrowser = browser;

if (!activeBrowser) {
  throw new Error("Chromium failed to launch");
}

const page = await activeBrowser.newPage({
  viewport: {
    width: 1440,
    height: 1000,
  },
});


        page.on(
          "console",
          msg => {

            console.log(
              "=== BROWSER CONSOLE ===",
              msg.type(),
              msg.text(),
            );

          },
        );

        page.on(
          "pageerror",
          error => {

            console.log(
              "=== BROWSER PAGE ERROR ===",
              error.message,
            );

          },
        );

        page.on(
          "requestfailed",
          request => {

            console.log(
              "=== REQUEST FAILED ===",
              request.url(),
              request.failure()?.errorText,
            );

          },
        );

        console.log(
          "=== PAGE CREATED ===",
        );

        await page.goto(
          "http://127.0.0.1:5174/e2e-reality.html",
          {
            waitUntil:
              "domcontentloaded",

            timeout:
              60000,
          },
        );

        console.log(
          "=== PAGE LOADED ===",
        );

await page.addScriptTag({
  url:
    "/src/test/browser/bootstrapCouncilCommunication.ts",
  type: "module",
});

console.log(
  "=== COUNCIL COMMUNICATION BOOTSTRAPPED ===",
);

const pendingBrowserRequests = new Set<string>();

        page.on("request", request => {
          const url = request.url();
          if (url.includes("/src/") || url.includes("/node_modules/")) {
            pendingBrowserRequests.add(url);
            console.log("=== BROWSER MODULE REQUEST ===", url);
          }
        });

        page.on("requestfinished", request => {
          pendingBrowserRequests.delete(request.url());
          if (
            request.url().includes("/src/") ||
            request.url().includes("/node_modules/")
          ) {
            console.log("=== BROWSER MODULE FINISHED ===", request.url());
          }
        });

        page.on("requestfailed", request => {
          pendingBrowserRequests.delete(request.url());
          console.log(
            "=== BROWSER MODULE REQUEST FAILED ===",
            request.url(),
            request.failure()?.errorText,
          );
        });

        console.log("=== SECURITY BOOTSTRAP: BEGIN ===");

        let bootstrapTimeout: ReturnType<typeof setTimeout> | undefined;
        try {
          await Promise.race([
            page.addScriptTag({
              url: "/src/test/browser/bootstrapFounderSecurityContext.ts",
              type: "module",
            }),
            new Promise<never>((_, reject) => {
              bootstrapTimeout = setTimeout(() => {
                reject(
                  new Error(
                    [
                      "Founder SecurityContext bootstrap exceeded 15000ms.",
                      "Pending browser module requests:",
                      ...Array.from(pendingBrowserRequests),
                    ].join("\\n"),
                  ),
                );
              }, 15000);
            }),
          ]);
        } catch (error) {
          console.error("=== SECURITY BOOTSTRAP: FAILED ===", error);
          throw error;
        } finally {
          if (bootstrapTimeout) clearTimeout(bootstrapTimeout);
        }

        console.log("=== SECURITY CONTEXT BOOTSTRAPPED ===");

        console.time("E2E: Council live file consultation");
        console.log(
          "=== CHECK WINDOW BEFORE WAIT ===",

          await page.evaluate(
            () => ({

              keys:
                Object.keys(window)
                  .filter(
                    key =>
                      key.includes("MYSTIC") ||
                      key.includes("COUNCIL") ||
                      key.includes("CONSULT"),
                  ),


              consult:
                typeof (
                  window as CouncilConsultWindow
                ).__MYSTICOS_COUNCIL_CONSULT__,

            }),
          ),
        );

console.timeEnd("E2E: Council live file consultation");

        await page.waitForFunction(
          () =>
            typeof (
              window as CouncilConsultWindow
            ).__MYSTICOS_COUNCIL_CONSULT__ === "function",

          undefined,

          {
            timeout:
              15000,
          },
        );

        console.log(
          "=== COUNCIL BRIDGE READY ===",
        );


        console.log(
          "=== SECURITY CONTEXT BOOTSTRAPPED ===",
        );

        const resource =
          "/evidence/MCK-BI-CANH-CONSULTATION-RESOURCE-001.txt";

        const result =
          await page.evaluate(
            async (
              resource,
            ) => {


              const consult =
                (
                  window as CouncilConsultWindow
                ).__MYSTICOS_COUNCIL_CONSULT__;



              if (!consult) {

                throw new Error(
                  "Council consultation bridge is not available",
                );

              }

              return await consult(
                `BÃ­ Cáº£nh, hÃ£y láº¥y ná»™i dung tháº­t cá»§a evidence resource: ${resource}`,
              );


            },

            resource,

          );

        console.log(
          "=== COUNCIL LIVE FILE CONTENT ===",
        );

        console.log(
          JSON.stringify(
            result,
            null,
            2,
          ),
        );

        expect(
          result.source,
        ).toBe(
          "BICANH",
        );



        expect(
          result.answer,
        ).toBeTruthy();



        expect(
          result.answer.length,
        ).toBeGreaterThan(
          0,
        );



        expect(
          result.answer,
        ).not.toContain(
          "available: false",
        );



        expect(
          result.answer,
        ).not.toContain(
          "content: null",
        );



        expect(
          result.answer,
        ).toContain(
          "MCK-BI-CANH-CONSULTATION-RESOURCE-001.txt",
        );



        expect(
          result.answer,
        ).toContain(
          "COUNCIL_CUSTOM_RESOURCE_SENTINEL_001",
        );


      },

      60000,

    );


  },
);
