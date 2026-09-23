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
} from "../../../test/e2e/ViteE2ERuntime";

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
  "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-WORK-016.2 â€” Council autonomous evidence iteration 2",
  () => {
    beforeAll(async () => {
      await startViteE2ERuntime();
    });

    afterAll(async () => {
      await stopViteE2ERuntime();
    });

    it(
      "carries the Reality Inspection result into the next Council Work iteration",
      async () => {

        await bootCommunication();

        const securityContext =
          createTestSecurityContext();

        const result =
          await queryBus.executeAsync<CouncilWorkResult>({
            name:
              "GET_BICANH_COUNCIL_WORK",

            payload: {
              requester:
                "COUNCIL-AUTONOMOUS-EVIDENCE-ITERATION2-TEST",

              workId:
                "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-WORK-016.2",

              objective:
                "Acquire authoritative evidence autonomously, inspect incomplete Reality, and continue Council Work using the resulting Reality Inspection.",

              question:
                "Can Council carry the Reality Inspection produced by INSPECT-REALITY into the next production Daily Work iteration?",

              checkpoint:
                "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-WORK-016.2",

              resource:
                "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

              securityContext,

              maxIterations:
                2,
            },
          });

        expect(
          result,
        ).toBeDefined();

        expect(
          result,
        ).not.toBeNull();

        expect(
          result.kind,
        ).toBe(
          "COUNCIL_WORK",
        );

        expect(
          result.iterations.length,
        ).toBeGreaterThanOrEqual(
          1,
        );

        const firstIteration =
          result.iterations[0];

        expect(
          firstIteration,
        ).toBeDefined();

        expect(
          firstIteration.response.kind,
        ).toBe(
          "COUNCIL_DAILY_WORK",
        );

        expect(
          firstIteration.response.evidenceAvailable,
        ).toBe(
          true,
        );

        expect(
          firstIteration.response.fileEvidenceContent,
        ).toContain(
          "COUNCIL_EVIDENCE_SENTINEL_001",
        );

        expect(
          firstIteration.response.reality.assessment,
        ).toBe(
          "PARTIAL",
        );

        expect(
          firstIteration.response.reality.inspection,
        ).toBeNull();

        expect(
          firstIteration.continuation,
        ).toBeDefined();

        expect(
          firstIteration.continuation?.action,
        ).toBe(
          "INSPECT-REALITY",
        );

        expect(
          result.iterations.length,
        ).toBeGreaterThanOrEqual(
          2,
        );

        const secondIteration =
          result.iterations[1];

        expect(
          secondIteration,
        ).toBeDefined();

        expect(
          secondIteration.request,
        ).toBeDefined();

        expect(
          secondIteration.request.realityInspection,
        ).toBeDefined();

        expect(
          secondIteration.request.realityInspection,
        ).not.toBeNull();

        expect(
          secondIteration.response,
        ).toBeDefined();

        expect(
          secondIteration.response.kind,
        ).toBe(
          "COUNCIL_DAILY_WORK",
        );

        expect(
          secondIteration.response.reality.inspection,
        ).toBeDefined();

        expect(
          secondIteration.response.reality.inspection,
        ).not.toBeNull();

        expect(
          result.status,
        ).toBeDefined();
      },
      30000,
    );
  },
);