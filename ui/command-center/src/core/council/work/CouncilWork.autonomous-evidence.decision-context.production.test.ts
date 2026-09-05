import {
  describe,
  expect,
  it,
} from "vitest";

import {
  queryBus,
} from "../../communication";

import {
  bootCommunication,
} from "../../kernel/boot/bootCommunication";

import {
  createTestSecurityContext,
} from "../../security/context/__tests__/createTestSecurityContext";

import type {
  CouncilWorkResult,
} from "./CouncilWorkContract";

describe(
  "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-WORK-016.3 — Council decision context completion",
  () => {
    it(
      "autonomously completes the canonical decision context after Reality continuation",
      async () => {
        await bootCommunication();

        const securityContext =
          createTestSecurityContext();

        const result =
          await queryBus.executeAsync<CouncilWorkResult>({
            name: "GET_BICANH_COUNCIL_WORK",
            payload: {
              requester:
                "COUNCIL-AUTONOMOUS-EVIDENCE-DECISION-CONTEXT-TEST",

              workId:
                "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-WORK-016.3",

              objective:
                "Acquire authoritative evidence, inspect incomplete Reality, and autonomously complete the canonical decision context.",

              question:
                "Can Council autonomously complete its decision context after Reality inspection?",

              checkpoint:
                "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-WORK-016.3",

              resource:
                "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

              securityContext,

              maxIterations: 3,
            },
          });

        expect(result).toBeDefined();
        expect(result).not.toBeNull();
        expect(result.kind).toBe("COUNCIL_WORK");

        expect(result.iterations.length).toBeGreaterThanOrEqual(2);

        expect(result.iterations.length).toBeGreaterThanOrEqual(2);

        const inspectionIteration =
          result.iterations.find(
            (iteration) =>
              iteration.continuation?.action ===
              "INSPECT-REALITY",
          );

        expect(inspectionIteration).toBeDefined();

        const inspectionRequest =
          inspectionIteration?.continuation?.request;

        expect(inspectionRequest).toBeDefined();

        const finalIteration =
          result.iterations[result.iterations.length - 1];

        expect(finalIteration).toBeDefined();

        expect(finalIteration.response).toBeDefined();

        expect(
          finalIteration.response.decisionContext,
        ).toBeDefined();

        expect(
          finalIteration.response.decisionContext?.realityInspection?.status,
        ).toBe("PASS");

        expect(
          finalIteration.response.decisionContext?.realityInspection
            ?.observations.length,
        ).toBeGreaterThan(0);

        expect(
          finalIteration.response.decisionContext?.decisionReady,
        ).toBe(true);

        expect(result.status).toBe("COMPLETED");
        expect(finalIteration.response.decisionContext).toBeDefined();
expect(finalIteration.response.decisionContext?.decisionReady).toBe(true);

        expect(result.status).toBe("COMPLETED");
      },
    );
  },
);





