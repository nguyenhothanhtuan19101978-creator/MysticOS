import {
  beforeAll,
  describe,
  expect,
  it,
} from "vitest";

import {
  bootCommunication,
} from "../../kernel/boot/bootCommunication";

import {
  queryBus,
} from "../../communication";

import {
  createTestSecurityContext,
} from "../../security/context/__tests__/createTestSecurityContext";

import type {
  CouncilWorkResult,
} from "./CouncilWorkContract";


describe(
  "MCK-BI-CANH-COUNCIL-WORK-FAILURE-RECOVERY",
  () => {

    beforeAll(async () => {
      await bootCommunication();
    });


    it(
      "blocks honestly when autonomous evidence acquisition fails",
      async () => {

        const securityContext =
          createTestSecurityContext();


        /*
         * Production-boundary failure test.
         *
         * The resource is intentionally invalid.
         *
         * We do NOT:
         * - call GET_EVIDENCE_BUNDLE;
         * - provide evidence manually;
         * - mock CouncilWorkLoop;
         * - fabricate a Decision Context.
         *
         * The request enters through the real
         * GET_BICANH_COUNCIL_WORK boundary.
         */
        const result =
          await queryBus.executeAsync<CouncilWorkResult>({
            name:
              "GET_BICANH_COUNCIL_WORK",

            payload: {

              requester:
                "COUNCIL-PHASE4-FAILURE-TEST",

              workId:
                "COUNCIL-PHASE4-FAILURE-001",

              objective:
                "Prove autonomous evidence failure recovery",

              question:
                "Can Council recover honestly when authoritative evidence cannot be acquired?",

              checkpoint:
                "PHASE4-FAILURE",

              resource:
                "http://localhost:5173/evidence/DOES-NOT-EXIST-PHASE4-001.txt",

              maxIterations:
                3,

              securityContext,

            },

          });


        expect(result)
          .toBeDefined();

        expect(result)
          .not
          .toBeNull();


        expect(result.kind)
          .toBe("COUNCIL_WORK");


        expect(result.workId)
          .toBe(
            "COUNCIL-PHASE4-FAILURE-001",
          );


        /*
         * Failure must terminate as BLOCKED.
         */
        expect(result.status)
          .toBe("BLOCKED");


        /*
         * Failure must never be reported
         * as successful Council Work.
         */
        expect(result.status)
          .not
          .toBe("COMPLETED");


        /*
         * There is no valid Daily Work response,
         * therefore there MUST NOT be a fabricated
         * final response / Decision Context.
         */
        expect(result.finalResponse)
          .toBeNull();


        /*
         * Failure metadata must be explicit.
         */
        expect(result.failure)
          .toBeDefined();


        expect(result.failure?.code)
          .toBe("DAILY_WORK_FAILED");


        expect(result.failure?.iterationIndex)
          .toBe(0);


        /*
         * The canonical autonomous evidence layer
         * must preserve its failure semantics.
         */
        expect(result.failure?.message)
          .toContain(
            "authoritative evidence",
          );


        /*
         * The first Daily Work iteration never
         * produced a valid response, so no fake
         * iteration may be recorded.
         */
        expect(result.iterations)
          .toHaveLength(0);

      },
    );

  },
);