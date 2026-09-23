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
} from "../../../../test/e2e/ViteE2ERuntime";

import {
  bootCommunication,
} from "../../../kernel/boot/bootCommunication";

import {
  queryBus,
} from "../../../communication";

import type {
  CouncilWorkResult,
} from "../CouncilWorkContract";

import {
  councilWorkLoop,
} from "../CouncilWorkLoop";
import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";

describe(
  "Council Work production path",
  () => {

    beforeAll(async () => {
      await startViteE2ERuntime();
    });

    afterAll(async () => {
      await stopViteE2ERuntime();
    });

    // giữ nguyên 2 test

    it(
      "executes Council Work through production QueryBus and reaches authoritative Bí Cảnh file evidence",
      async () => {

        await bootCommunication();


        const result =
          await queryBus.executeAsync<CouncilWorkResult>(
            {
              name:
                "GET_BICANH_COUNCIL_WORK",

              payload: {

                requester:
                  "COUNCIL-PRODUCTION-TEST",

                workId:
                  "MCK-BI-CANH-COUNCIL-WORK-PRODUCTION-001",

                objective:
                  "Verify the production Council Work execution path.",

                question:
                  "Can production Council Work acquire and use authoritative Bí Cảnh evidence through the production communication boundary?",

                checkpoint:
                "MCK-BI-CANH-COUNCIL-WORK-PRODUCTION-001",

              resource:
                "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

              securityContext:
                createTestSecurityContext(),

              },
            },
          );


        expect(
          result,
        )
          .toBeDefined();


        expect(
          result.kind,
        )
          .toBe(
            "COUNCIL_WORK",
          );


        expect(
          result.workId,
        )
          .toBe(
            "MCK-BI-CANH-COUNCIL-WORK-PRODUCTION-001",
          );


        expect(
          result.iterations.length,
        )
          .toBeGreaterThanOrEqual(
            1,
          );


        expect(
          result.finalResponse.kind,
        )
          .toBe(
            "COUNCIL_DAILY_WORK",
          );


        expect(
          result.finalResponse.evidenceContent,
        )
          .not
          .toBeNull();


        expect(
          result.finalResponse.evidenceSnapshot,
        )
          .not
          .toBeNull();


        expect(
          result.finalResponse.fileEvidenceContent,
        )
          .toContain(
            "COUNCIL_EVIDENCE_SENTINEL_001",
          );


        const firstIteration =
          result.iterations[0];


        expect(
          firstIteration,
        )
          .toBeDefined();


        expect(
          firstIteration.response.kind,
        )
          .toBe(
            "COUNCIL_DAILY_WORK",
          );


        expect(
          firstIteration.response.reality,
        )
          .toBeDefined();


        expect(
          firstIteration.continuation,
        )
          .not
          .toBeNull();


        expect(
          firstIteration.continuation?.action,
        )
          .toBe(
            "INSPECT-REALITY",
          );


       expect(
  result.status,
)
  .toBe(
    "COMPLETED",
  );

      },
      30000,
    );


    it(
      "executes INSPECT-REALITY and propagates its report into the next Council iteration",
      async () => {

        await bootCommunication();


        const result =
          await councilWorkLoop.invoke({

            requester:
              "COUNCIL-PRODUCTION-REALITY-TEST",

            workId:
              "MCK-BI-CANH-COUNCIL-WORK-REALITY-EXECUTION-001",

            objective:
              "Continue Council Work into Reality inspection.",

            question:
              "What is incomplete in the current Reality state?",

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-014.5",

            resource:
              "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

            securityContext:
  createTestSecurityContext(),  

            maxIterations:
              2,

          });


        expect(
          result.iterations.length,
        )
          .toBe(
            2,
          );


        const firstIteration =
          result.iterations[0];


        expect(
          firstIteration.continuation,
        )
          .not
          .toBeNull();


        expect(
          firstIteration.continuation?.action,
        )
          .toBe(
            "INSPECT-REALITY",
          );


        const secondIteration =
          result.iterations[1];


        expect(
          secondIteration,
        )
          .toBeDefined();


        expect(
          secondIteration.request.workId,
        )
          .toBe(
            "MCK-BI-CANH-COUNCIL-WORK-REALITY-EXECUTION-001/inspect-reality",
          );


        /*
         * ======================================================
         * PHASE 2A — REALITY REPORT PROPAGATION
         * ======================================================
         */

        expect(
          secondIteration.request.realityInspection,
        )
          .toBeDefined();


        expect(
          secondIteration.request.realityInspection?.status,
        )
          .toBe(
            "PASS",
          );


        expect(
          secondIteration.response.reality.inspection,
        )
          .not
          .toBeNull();


        expect(
          secondIteration.response.reality.inspection?.status,
        )
          .toBe(
            "PASS",
          );

      },
      30000,
    );

  },
);

