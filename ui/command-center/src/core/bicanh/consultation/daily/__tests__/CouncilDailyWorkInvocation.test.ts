import {
  describe,
  expect,
  it,
} from "vitest";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";


import {
  queryBus,
} from "../../../../communication";


import type {
  CouncilDailyWorkResponse,
} from "../CouncilDailyWorkContract";


import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";


describe(
  "MCK-BI-CANH-CONSULTATION-016.1 — Council Daily Work",
  () => {

    it(
      "consumes authoritative evidence through Autonomous Evidence Work",
      async () => {

        await bootCommunication();


        const result =
          await queryBus.executeAsync<
            CouncilDailyWorkResponse
          >({

            name:
              "GET_BICANH_DAILY_WORK",

            payload: {

              requester:
                "COUNCIL",

              workId:
                "MCK-BI-CANH-CONSULTATION-016.1",

              objective:
                "Council th?c s? s? d?ng Bí C?nh trong công vi?c h?ng ngày.",

              checkpoint:
                "MCK-BI-CANH-CONSULTATION-016.1",

              question:
                "Bí C?nh hi?n t?i cung c?p b?ng ch?ng gì cho công vi?c h?ng ngày c?a H?i d?ng?",

              securityContext:
                createTestSecurityContext(),

            },

          });


        expect(
          result,
        )
          .not
          .toBeNull();


        if (result === null) {

          throw new Error(
            "GET_BICANH_DAILY_WORK returned null",
          );

        }


        expect(
          result.kind,
        )
          .toBe(
            "COUNCIL_DAILY_WORK",
          );


        expect(
          result.workId,
        )
          .toBe(
            "MCK-BI-CANH-CONSULTATION-016.1",
          );


        expect(
          result.checkpoint,
        )
          .toBe(
            "MCK-BI-CANH-CONSULTATION-016.1",
          );


        /*
         * =======================================================
         * AUTHORITATIVE EVIDENCE
         * =======================================================
         */

        expect(
          result.evidenceAvailable,
        )
          .toBe(
            true,
          );


        expect(
          result.fileEvidenceContent,
        )
          .toEqual(
            expect.any(String),
          );


        expect(
          result.fileEvidenceContent.trim().length,
        )
          .toBeGreaterThan(
            0,
          );


        expect(
          result.fileEvidenceContent,
        )
          .toContain(
            "COUNCIL_EVIDENCE_SENTINEL_001",
          );


        /*
         * =======================================================
         * CANONICAL CONTENT / SNAPSHOT
         * =======================================================
         */

        expect(
          result.evidenceContent,
        )
          .not
          .toBeNull();


        expect(
          result.evidenceSnapshot,
        )
          .not
          .toBeNull();


        /*
         * =======================================================
         * REALITY / DECISION CONTEXT
         * =======================================================
         */

        expect(
          result.reality,
        )
          .toBeDefined();


        expect(
          result.reality.assessment,
        )
          .toBeDefined();


        expect(
          result.reality.severity,
        )
          .toBeDefined();


        expect(
          result.reality.decisionReady,
        )
          .toBeDefined();


        expect(
          result.reality.evidenceAvailable,
        )
          .toBe(
            result.evidenceAvailable,
          );


        /*
         * =======================================================
         * 016.1 BOUNDARY
         *
         * Daily Work currently reports observed evidence.
         * Interpretation into changes / decisions / nextWork
         * belongs to 016.2.
         * =======================================================
         */

        expect(
          result.changes.items,
        )
          .toEqual(
            [],
          );


        expect(
          result.decisions.items,
        )
          .toEqual(
            [],
          );


        expect(
  result.nextWork,
).toHaveLength(
  1,
);

expect(
  result.nextWork[0],
).toMatchObject(
  {
    id:
      "MCK-BI-CANH-CONSULTATION-016.1:INSPECT-REALITY",

    title:
      "Inspect incomplete Reality state",

    priority:
      "HIGH",

    decisionRequired:
      false,

  },
);

expect(
  result.nextWork[0].evidenceBasis,
).toEqual(
  [
    "checkpoint:MCK-BI-CANH-CONSULTATION-016.1",
    "assessment:PARTIAL",
    "severity:WARNING",
    "decisionReady:false",
    "evidenceAvailable:true",
    "runtimeRendering:false",
    "runtimeOnline:true",
    "runtimeHealthErrors:[]",
    "runtimeHealthWarnings:[]",
    "authority:AUTHORITATIVE",
  ],
);

        console.log(
          "=== COUNCIL DAILY WORK 016.1 ===",
        );


        console.log(
          JSON.stringify(
            result,
            null,
            2,
          ),
        );


        console.log(
          "=== COUNCIL DAILY WORK FILE EVIDENCE ===",
        );


        console.log(
          result.fileEvidenceContent,
        );

      },
    );

  },
);


