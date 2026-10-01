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

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../bicanh/evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
describe(
  "Council Work Decision Context",
  () => {
    beforeAll(async () => {
      await startViteE2ERuntime();
    });

    afterAll(async () => {
      await stopViteE2ERuntime();
    });
    it(
      "combines canonical evidence context with Reality inspection without changing evidence semantics",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);

        const result =
          await councilWorkLoop.invoke({

            requester:
              "COUNCIL-DECISION-CONTEXT-TEST",

            workId:
              "MCK-BI-CANH-COUNCIL-WORK-DECISION-CONTEXT-001",

            objective:
              "Verify Reality inspection becomes part of Council Decision Context.",

            question:
              "Can Council combine authoritative evidence context with the inspected Reality result?",
            resource:
  "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",  

            checkpoint:
              "MCK-BI-CANH-CONSULTATION-014.5",
            securityContext:
  createTestSecurityContext(),

            maxIterations:
              2,

          });

        expect(
          result.iterations.length,
        ).toBe(2);

        const first =
          result.iterations[0];

        const second =
          result.iterations[1];

        expect(first).toBeDefined();
        expect(second).toBeDefined();

        expect(
          first.continuation?.action,
        ).toBe(
          "INSPECT-REALITY",
        );

        expect(
          second.request.realityInspection,
        ).toBeDefined();

        expect(
          second.request.realityInspection?.status,
        ).toBe(
          "PASS",
        );

        expect(
          second.response.reality.inspection,
        ).not.toBeNull();

        expect(
          second.response.reality.inspection?.status,
        ).toBe(
          "PASS",
        );

        /**
         * Inspection success preserves canonical evidence
         * decision readiness; it does not manufacture it.
         */
        expect(
          second.response.reality.decisionReady,
        ).toBe(
          true,
        );
        expect(
  second.response.decisionContext,
).toBeDefined();

expect(
  second.response.decisionContext.kind,
).toBe(
  "COUNCIL_DECISION_CONTEXT",
);

expect(
  second.response.decisionContext.realityInspection,
).not.toBeNull();

expect(
  second.response.decisionContext.realityInspection?.status,
).toBe(
  "PASS",
);

expect(
  second.response.decisionContext.realityInspectionAvailable,
).toBe(
  true,
);

expect(
  second.response.decisionContext.decisionReady,
).toBe(
  second.response.decisionContext.evidence.decisionReady,
);
      },
    );

       },
      30000,
    );