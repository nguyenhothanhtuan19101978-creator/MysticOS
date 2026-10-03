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

        /*
         * ====================================================
         * BROWSER DIAGNOSTICS
         *
         * Capture browser console and page errors before
         * navigation so bootstrap failures are visible.
         * ====================================================
         */

        page.on(
          "console",
          (msg) => {
            console.log(
              "[BROWSER]",
              msg.type(),
              msg.text(),
            );
          },
        );

        page.on(
          "pageerror",
          (error) => {
            console.log(
              "[BROWSER PAGE ERROR]",
              error.message,
            );
          },
        );

        try {
          await page.goto(
  "http://127.0.0.1:5173/",
            {
              waitUntil:
                "domcontentloaded",

              timeout:
                15000,
            },
          );

          await page.waitForFunction(
            () =>
              typeof window.__MYSTICOS_COUNCIL_CONSULT__ ===
              "function",

            undefined,

            {
              timeout:
                15000,
            },
          );

          await page.addScriptTag({
            url:
              "/src/test/browser/bootstrapFounderSecurityContext.ts",

            type:
              "module",
          });

          await page.waitForFunction(
            () =>
              document.querySelectorAll(
                "h1,h2,h3,h4,h5,h6,p,button,a,input,textarea,select,[role=button],[role=status],[aria-label]",
              ).length > 0,

            undefined,

            {
              timeout:
                15000,
            },
          );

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

                return await consult(
                  question,
                );
              },

              "Bí Cảnh, dashboard hiện tại có nội dung gì?",
            );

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

          expect(result.answer).toContain(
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

          console.log(
            "=== COUNCIL LIVE DASHBOARD ANSWER ===",
          );

          console.log(
            result.answer,
          );

          /*
           * Do not await browser.close().
           *
           * MysticOS starts persistent runtime / rendering loops
           * inside the browser page. In Vitest this can cause the
           * Playwright close operation to wait until the test timeout.
           *
           * The actual consultation request has already completed
           * before this point.
           */
          void browser.close();
        } catch (error) {
          void browser.close();

          throw error;
        }
      },

      60000,
    );
  },
);
