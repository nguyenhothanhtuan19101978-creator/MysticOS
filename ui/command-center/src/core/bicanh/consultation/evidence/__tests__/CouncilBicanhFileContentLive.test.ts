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
} from "playwright";


describe(
  "MCK-BI-CANH-CONSULTATION-015 — Council live file content retrieval",
  () => {
        beforeAll(
      async () => {
        await startViteE2ERuntime();
      },
    );

    afterAll(
      async () => {
        await stopViteE2ERuntime();
      },
    );

    it(
      "retrieves real evidence file content through GET_FILE_EVIDENCE",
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


        await page.goto(
          "http://localhost:5173/",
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


        const result =
          await page.evaluate(
            async (
              resource,
            ) => {

              const consult =
                window.__MYSTICOS_COUNCIL_CONSULT__;


              if (!consult) {

                throw new Error(
                  "Council consultation bridge is not available",
                );

              }


              return await consult(
                `Bí Cảnh, hãy lấy nội dung thật của evidence resource: ${resource}`,
              );

            },

            "/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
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
          "MCK-UI-REALITY-REFINEMENT-001-search.txt",
        );


        expect(
          result.answer,
        ).toContain(
          "COUNCIL_EVIDENCE_SENTINEL_001",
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

      },

      20000,
    );

  },
);

