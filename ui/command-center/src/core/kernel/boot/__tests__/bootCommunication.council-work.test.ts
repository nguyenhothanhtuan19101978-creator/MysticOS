import { describe, expect, it } from "vitest";

import {
  bootCommunication,
} from "../bootCommunication";

import {
  queryBus,
} from "../../../communication";

import type {
  CouncilWorkResult,
} from "../../../council/work/CouncilWorkContract";

import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";

describe(
  "bootCommunication Council Work integration",
  () => {

    it(
      "exposes Council Work through the production QueryBus and reaches the Bí Cảnh evidence path",
      async () => {

        await bootCommunication();

        const result =
          await queryBus.executeAsync<CouncilWorkResult>(
            {
              name:
                "GET_BICANH_COUNCIL_WORK",

              payload: {
                requester:
                  "COUNCIL-INTEGRATION-TEST",

                workId:
                  "MCK-BI-CANH-CONSULTATION-016.2",

                objective:
                  "Verify production Council Work execution path.",

                question:
                  "Can Council Work acquire and use authoritative Bí Cảnh evidence through the production communication boundary?",

                checkpoint:
                  "MCK-BI-CANH-CONSULTATION-016.2",

                securityContext:
                  createTestSecurityContext(),

                
              },
            },
          );

        expect(result)
          .toBeDefined();

        expect(result.kind)
          .toBe("COUNCIL_WORK");

        expect(result.workId)
          .toBe(
            "MCK-BI-CANH-CONSULTATION-016.2",
          );

        expect(result.iterations.length)
          .toBeGreaterThanOrEqual(1);

        expect(result.finalResponse.kind)
          .toBe("COUNCIL_DAILY_WORK");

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

        expect(
          result.iterations[0].response.kind,
        )
          .toBe("COUNCIL_DAILY_WORK");

        expect(
          result.iterations[0].response.reality,
        )
          .toBeDefined();
          console.log(
  "=== COUNCIL WORK ITERATIONS ===",
);



        expect(
          result.iterations[0].continuation,
        )
          .not
          .toBeNull();

        expect(
          result.iterations[0].continuation?.action,
        )
          .toBe("INSPECT-REALITY");

        expect(result.status)
          .toBe("COMPLETED");

      },
    );

  },
);


