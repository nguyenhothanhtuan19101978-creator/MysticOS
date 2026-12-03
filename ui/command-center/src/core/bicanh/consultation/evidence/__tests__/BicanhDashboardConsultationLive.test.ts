
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from "vitest";

import {
  chromium,
} from "playwright";

import {
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "../../../../../test/e2e/ViteE2ERuntime";

import type {
  BicanhConsultationResponse,
} from "../../BicanhConsultationContract";

describe(
  "MCK-BI-CANH-DASHBOARD-READ-004 Council dashboard consultation",
  () => {
    beforeAll(async () => {
      await startViteE2ERuntime();
    });

    afterAll(async () => {
      await stopViteE2ERuntime();
    });

    it(
      "answers a live dashboard question through GET_DASHBOARD_SNAPSHOT",
      async () => {
        const browser = await chromium.launch({
          headless: true,
        });

        const page = await browser.newPage({
          viewport: {
            width: 1440,
            height: 1000,
          },
        });

        /*
         * ====================================================
         * BROWSER DIAGNOSTICS
         *
         * Capture browser console, page errors, and network
         * requests before navigation.
         * ====================================================
         */

        page.on("console", (msg) => {
          console.log(
            "[BROWSER]",
            msg.type(),
            msg.text(),
          );

          if (msg.type() === "error") {
            console.log(
              "[BROWSER ERROR LOCATION]",
              msg.location(),
            );
          }
        });

        page.on("pageerror", (error) => {
          console.log(
            "[BROWSER PAGE ERROR]",
            error.message,
          );

          console.log(
            "[BROWSER PAGE ERROR STACK]",
            error.stack ?? "(no stack available)",
          );
        });

        /*
         * Capture requests belonging to React, React DOM,
         * React Three Fiber, Drei, and the failing renderer.
         */

        page.on("request", (request) => {
          const url = request.url();

          if (
            /react|react-dom|react-three|scheduler|MysticReality3DRenderer/i.test(
              url,
            )
          ) {
            console.log(
              "[BICANH PAGE REQUEST]",
              request.method(),
              url,
            );
          }
        });

        page.on("response", (response) => {
          const url = response.url();

          if (
            /react|react-dom|react-three|scheduler|MysticReality3DRenderer/i.test(
              url,
            )
          ) {
            console.log(
              "[BICANH PAGE RESPONSE]",
              response.status(),
              url,
            );
          }
        });

        page.on("requestfailed", (request) => {
          const url = request.url();

          if (
            /react|react-dom|react-three|scheduler|MysticReality3DRenderer/i.test(
              url,
            )
          ) {
            console.log(
              "[BICANH PAGE REQUEST FAILED]",
              url,
              request.failure()?.errorText ?? "unknown",
            );
          }
        });

        try {
          /*
           * ====================================================
           * 1. OPEN COMMAND CENTER
           * ====================================================
           */

          await page.goto(
            "http://127.0.0.1:5173/",
            {
              waitUntil: "domcontentloaded",
              timeout: 15000,
            },
          );

          /*
           * ====================================================
           * 2. CAPTURE MODULES LOADED BY THE MAIN PAGE
           *
           * This captures resource URLs from this exact
           * Playwright page, not the secondary Vite server.
           * ====================================================
           */

          const modulesAfterNavigation =
            await page.evaluate(() => {
              return performance
                .getEntriesByType("resource")
                .map((entry) => entry.name)
                .filter((url) =>
                  /react|react-dom|react-three|scheduler|MysticReality3DRenderer/i.test(
                    url,
                  ),
                );
            });

          console.log(
            "=== BICANH MODULES AFTER NAVIGATION ===",
          );

          for (const url of modulesAfterNavigation) {
            console.log(
              "[BICANH MODULE]",
              url,
            );
          }

          /*
           * ====================================================
           * 3. BOOTSTRAP COUNCIL COMMUNICATION
           * ====================================================
           */

          await page.addScriptTag({
            url: "/src/test/browser/bootstrapCouncilCommunication.ts",
            type: "module",
          });

          await page.waitForFunction(
            () =>
              typeof window.__MYSTICOS_COUNCIL_CONSULT__ ===
              "function",
            undefined,
            {
              timeout: 15000,
            },
          );

          /*
           * ====================================================
           * 4. BOOTSTRAP FOUNDER SECURITY CONTEXT
           * ====================================================
           */

          await page.addScriptTag({
            url: "/src/test/browser/bootstrapFounderSecurityContext.ts",
            type: "module",
          });

          /*
           * ====================================================
           * 5. CAPTURE MODULES AFTER BOTH BOOTSTRAPS
           * ====================================================
           */

          const modulesAfterBootstrap =
            await page.evaluate(() => {
              return performance
                .getEntriesByType("resource")
                .map((entry) => entry.name)
                .filter((url) =>
                  /react|react-dom|react-three|scheduler|MysticReality3DRenderer/i.test(
                    url,
                  ),
                );
            });

          console.log(
            "=== BICANH MODULES AFTER BOOTSTRAP ===",
          );

          for (const url of modulesAfterBootstrap) {
            console.log(
              "[BICANH MODULE]",
              url,
            );
          }

          /*
           * ====================================================
           * 6. WAIT FOR RENDERED PAGE CONTENT
           * ====================================================
           */

          await page
            .locator(
              '[data-council-consultation-layer] h2',
            )
            .filter({
              hasText: "Council → Bí Cảnh",
            })
            .waitFor({
              state: "visible",
              timeout: 15000,
            });

          await page
            .locator(
              '[data-council-consultation-layer] input[placeholder="Hỏi Bí Cảnh..."]',
            )
            .waitFor({
              state: "visible",
              timeout: 15000,
            });

          /*
           * ====================================================
           * 7. COUNCIL LIVE CONSULTATION
           * ====================================================
           */

          const result =
            await page.evaluate(
              async (
                question,
              ): Promise<BicanhConsultationResponse> => {
                const consult =
                  window.__MYSTICOS_COUNCIL_CONSULT__;

                if (!consult) {
                  throw new Error(
                    "Council consultation bridge is not available",
                  );
                }

                return await consult(question);
              },
              "Bí Cảnh, dashboard hiện tại có nội dung gì?",
            );

          /*
           * ====================================================
           * 8. ASSERTIONS
           * ====================================================
           */

          expect(
            result.source,
          ).toBe(
            "BICANH",
          );

          expect(
            result.answer,
          ).toContain(
            "LIVE DASHBOARD",
          );

          expect(
            result.answer,
          ).toContain(
            "http://127.0.0.1:5173/",
          );

          expect(
            result.references,
          ).toContain(
            "GET_DASHBOARD_SNAPSHOT",
          );

          expect(
            result.answer,
          ).not.toContain(
            "Total elements: 0",
          );

          /*
           * ====================================================
           * 9. FINAL MODULE SNAPSHOT
           * ====================================================
           */

          const finalDiagnostics =
            await page.evaluate(() => ({
              pageUrl: window.location.href,

              title: document.title,

              bodyTextLength:
                document.body.innerText.trim().length,

              resources:
                performance
                  .getEntriesByType("resource")
                  .map((entry) => entry.name)
                  .filter((url) =>
                    /react|react-dom|react-three|scheduler|MysticReality3DRenderer/i.test(
                      url,
                    ),
                  ),
            }));

          console.log(
            "=== BICANH FINAL BROWSER DIAGNOSTICS ===",
          );

          console.log(
            JSON.stringify(
              finalDiagnostics,
              null,
              2,
            ),
          );

          console.log(
            "=== COUNCIL LIVE DASHBOARD ANSWER ===",
          );

          console.log(
            result.answer,
          );

          /*
           * Do not await browser.close().
           *
           * Preserve the existing runtime lifecycle behavior.
           */

          void browser.close();
        } catch (error) {
          console.log(
            "=== BICANH TEST FAILURE ===",
          );

          if (error instanceof Error) {
            console.log(error.message);
            console.log(error.stack ?? "(no stack available)");
          } else {
            console.log(error);
          }

          void browser.close();

          throw error;
        }
      },
      60000,
    );
  },
);
