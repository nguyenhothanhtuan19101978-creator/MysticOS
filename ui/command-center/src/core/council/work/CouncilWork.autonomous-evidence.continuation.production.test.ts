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
  "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-WORK-016.1 — Council autonomous evidence continuation",
  () => {
    beforeAll(async () => {
      await startViteE2ERuntime();
    });

    afterAll(async () => {
      await stopViteE2ERuntime();
    });

    it(
      "autonomously acquires evidence and preserves production Council continuation",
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
                "COUNCIL-AUTONOMOUS-EVIDENCE-CONTINUATION-TEST",

              workId:
                "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-WORK-016.1",

              objective:
                "Autonomously acquire authoritative Bí Cảnh evidence and continue Council work from the resulting Reality assessment.",

              question:
                "Can Council autonomously acquire evidence and preserve the production continuation path when Reality requires further inspection?",

              checkpoint:
                "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-WORK-016.1",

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
          firstIteration.response,
        ).toBeDefined();

        expect(
          firstIteration.response.kind,
        ).toBe(
          "COUNCIL_DAILY_WORK",
        );

        expect(
          firstIteration.response.evidenceContent,
        ).toBeDefined();

        expect(
          firstIteration.response.fileEvidenceContent,
        ).toContain(
          "COUNCIL_EVIDENCE_SENTINEL_001",
        );

        expect(
          firstIteration.continuation,
        ).toBeDefined();

        expect(
          firstIteration.continuation?.action,
        ).toBe(
          "INSPECT-REALITY",
        );

        expect(
          firstIteration.continuation?.request,
        ).toBeDefined();

        expect(
          result.status,
        ).toBeDefined();
      },
      30000,
    );
  },
);