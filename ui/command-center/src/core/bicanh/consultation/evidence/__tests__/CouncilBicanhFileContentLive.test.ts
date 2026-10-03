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

        console.log(
          "=== BEFORE E2E RUNTIME START ===",
        );

        await startViteE2ERuntime();

        console.log(
          "=== AFTER E2E RUNTIME START ===",
        );

      },
    );



    afterAll(
      async () => {

        console.log(
          "=== STOP E2E RUNTIME ===",
        );

        await stopViteE2ERuntime();

      },
    );



    it(
      "retrieves real evidence file content through GET_FILE_EVIDENCE",
      async () => {


        console.log(
          "=== TEST START ===",
        );



        const browser =
          await chromium.launch({
            headless:
              true,
          });



        const page =
          await browser.newPage({
            viewport: {
              width:
                1440,

              height:
                1000,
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
                  window as any
                ).__MYSTICOS_COUNCIL_CONSULT__,

            }),
          ),
        );



        await page.waitForFunction(
          () =>
            typeof (
              window as any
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



        await page.addScriptTag({

          url:
            "/src/test/browser/bootstrapFounderSecurityContext.ts",

          type:
            "module",

        });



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
                  window as any
                ).__MYSTICOS_COUNCIL_CONSULT__;



              if (!consult) {

                throw new Error(
                  "Council consultation bridge is not available",
                );

              }



              return await consult(
                `Bí Cảnh, hãy lấy nội dung thật của evidence resource: ${resource}`,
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



        void browser.close();


      },

      60000,

    );


  },
);