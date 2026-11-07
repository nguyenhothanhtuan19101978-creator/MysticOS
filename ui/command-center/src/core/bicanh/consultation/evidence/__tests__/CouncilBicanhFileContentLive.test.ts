import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from "vitest";
import {
  chromium,
  type Browser,
} from "playwright";

import {
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "../../../../../test/e2e/ViteE2ERuntime";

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
        browser = await chromium.launch({
          headless: true,
        });

        const page = await browser.newPage({
          viewport: {
            width: 1440,
            height: 1000,
          },
        });

        await page.goto(
          "http://127.0.0.1:5174/e2e-council.html",
          {
            waitUntil: "domcontentloaded",
            timeout: 60000,
          },
        );

        await page.addScriptTag({
          url: "/src/test/browser/bootstrapCouncilCommunication.ts",
          type: "module",
        });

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
                    "Founder SecurityContext bootstrap exceeded 15000ms",
                  ),
                );
              }, 15000);
            }),
          ]);
        } finally {
          if (bootstrapTimeout) {
            clearTimeout(bootstrapTimeout);
          }
        }

        await page.waitForFunction(
          () =>
            typeof (
              window as CouncilConsultWindow
            ).__MYSTICOS_COUNCIL_CONSULT__ === "function",
          undefined,
          {
            timeout: 15000,
          },
        );

        const resource =
          "/evidence/MCK-BI-CANH-CONSULTATION-RESOURCE-001.txt";

        const result = await page.evaluate(
          async (resource) => {
            const consult = (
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

        expect(result.source).toBe("BICANH");
        expect(result.answer).toBeTruthy();
        expect(result.answer.length).toBeGreaterThan(0);
        expect(result.answer).not.toContain("available: false");
        expect(result.answer).not.toContain("content: null");
        expect(result.answer).toContain(
          "MCK-BI-CANH-CONSULTATION-RESOURCE-001.txt",
        );
        expect(result.answer).toContain(
          "COUNCIL_CUSTOM_RESOURCE_SENTINEL_001",
        );
      },
      60000,
    );
  },
);
