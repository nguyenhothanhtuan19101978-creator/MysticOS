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
  councilWorkLoop,
} from "../CouncilWorkLoop";

import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";

describe(
  "Council Work Reality propagation",
  () => {

    beforeAll(async () => {
      await startViteE2ERuntime();
    });

    afterAll(async () => {
      await stopViteE2ERuntime();
    });

        it(
      "carries INSPECT-REALITY report into the next Council Work iteration",
      async () => {

        await bootCommunication();

        const result =
          await councilWorkLoop.invoke({

            requester:
              "COUNCIL-REALITY-PROPAGATION-TEST",

            workId:
              "MCK-BI-CANH-COUNCIL-WORK-REALITY-PROPAGATION-001",

            objective:
              "Verify Reality inspection becomes usable Council context.",

            question:
              "Can Council use the Reality inspection result in the next work iteration?",

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-014.5",

            resource:
              "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

            maxIterations:
              2,

            securityContext:
              createTestSecurityContext(),
          });

        console.log(
          "=== REALITY PROPAGATION RESULT ===",
          JSON.stringify(
            result,
            null,
            2,
          ),
        );

        expect(
          result.iterations.length,
        )
          .toBe(
            2,
          );

        const first =
          result.iterations[0];

        const second =
          result.iterations[1];

        /*
         * ======================================================
         * ITERATION 1
         * ======================================================
         */

        expect(
          first,
        )
          .toBeDefined();

        expect(
          first.continuation,
        )
          .not
          .toBeNull();

        expect(
          first.continuation?.action,
        )
          .toBe(
            "INSPECT-REALITY",
          );

        /*
         * ======================================================
         * ITERATION 2 REQUEST
         * ======================================================
         */

        expect(
          second.request.realityInspection,
        )
          .toBeDefined();

        expect(
          second.request.realityInspection?.status,
        )
          .toBe(
            "PASS",
          );

        /*
         * ======================================================
         * ITERATION 2 RESPONSE
         * ======================================================
         */

        expect(
          second.response.reality.inspection,
        )
          .not
          .toBeNull();

        expect(
          second.response.reality.inspection?.status,
        )
          .toBe(
            "PASS",
          );

      },
      30000,
    );

  },
);