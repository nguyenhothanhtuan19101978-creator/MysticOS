import { describe, expect, it } from "vitest";

import {
  bootCommunication,
} from "../../../kernel/boot/bootCommunication";

import {
  queryBus,
} from "../../../communication";

import type {
  CouncilWorkResult,
} from "../CouncilWorkContract";


describe(
  "Council Work production path",
  () => {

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
              },
            },
          );


        /*
         * ============================================================
         * PRODUCTION COUNCIL WORK CONTRACT
         * ============================================================
         */

        expect(result)
          .toBeDefined();

        expect(result.kind)
          .toBe("COUNCIL_WORK");

        expect(result.workId)
          .toBe(
            "MCK-BI-CANH-COUNCIL-WORK-PRODUCTION-001",
          );


        /*
         * ============================================================
         * PRODUCTION WORK LOOP
         * ============================================================
         */

        expect(result.iterations.length)
          .toBeGreaterThanOrEqual(1);

        expect(result.finalResponse.kind)
          .toBe("COUNCIL_DAILY_WORK");


        /*
         * ============================================================
         * AUTHORITATIVE BÍ CẢNH EVIDENCE
         * ============================================================
         */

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


        /*
         * ============================================================
         * FIRST COUNCIL WORK ITERATION
         * ============================================================
         */

        const firstIteration =
          result.iterations[0];

        expect(firstIteration)
          .toBeDefined();

        expect(firstIteration.response.kind)
          .toBe("COUNCIL_DAILY_WORK");

        expect(firstIteration.response.reality)
          .toBeDefined();

        expect(firstIteration.continuation)
          .not
          .toBeNull();


        /*
         * ============================================================
         * CURRENT PRODUCTION CONTINUATION
         *
         * Evidence acquisition has completed, while the current
         * Council Work continuation requires reality inspection.
         * Therefore BLOCKED is an expected domain state.
         * ============================================================
         */

        expect(
          firstIteration.continuation?.action,
        )
          .toBe("INSPECT-REALITY");

        expect(result.status)
          .toBe("BLOCKED");

      },
    );

  },
);

