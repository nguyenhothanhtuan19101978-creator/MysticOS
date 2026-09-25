import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  CouncilAutonomousActivation,
} from "./CouncilAutonomousActivation";

import {
  CouncilWorkIntentQueue,
} from "./CouncilWorkIntentSource";

import {
  securityContextManager,
} from "../../security/context/SecurityContextManager";

import {
  bootCommunication,
} from "../../kernel/boot/bootCommunication";

import {
  createTestSecurityContext,
} from "../../security/context/__tests__/createTestSecurityContext";

import type {
  CouncilWorkResult,
} from "./CouncilWorkContract";

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../bicanh/evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

import {
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "../../../test/e2e/ViteE2ERuntime";

describe(
  "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-ACTIVATION-E2E",
  () => {
    beforeAll(async () => {
      await startViteE2ERuntime();
    });

    afterAll(async () => {
      await stopViteE2ERuntime();
    });

    it(
      "carries an autonomous Council intent through real evidence acquisition and Decision Context",
      async () => {
        await bootCommunication(
          new NodeCouncilBicanhEvidenceFileProvider(),
        );

        const securityContext =
          createTestSecurityContext();

        const queue =
          new CouncilWorkIntentQueue();

        queue.publish({
          intentId:
            "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-ACTIVATION-E2E-001",

          requester:
            "COUNCIL-AUTONOMOUS-EVIDENCE-E2E",

          objective:
            "Autonomously acquire authoritative evidence and complete Council decision context.",

          question:
            "Can Council autonomously acquire authoritative evidence from an intent and continue to a decision-ready context?",

          checkpoint:
            "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-ACTIVATION-E2E-001",

          resource:
            "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
        });

        const originalContext =
          securityContextManager.getContext;

        const contextSpy =
          vi
            .spyOn(
              securityContextManager,
              "getContext",
            )
            .mockReturnValue(
              securityContext,
            );

        try {
          const activation =
            new CouncilAutonomousActivation(
              queue,
            );

          const activationResult =
            await activation.activateNext();

          expect(
            activationResult.activated,
          ).toBe(true);

          expect(
            activationResult.result,
          ).not.toBeNull();

          const result =
            activationResult.result as CouncilWorkResult;

          console.log(
            "=== AUTONOMOUS ACTIVATION RESULT ===",
            JSON.stringify(result, null, 2),
          );

          expect(
            result.kind,
          ).toBe(
            "COUNCIL_WORK",
          );

          expect(
            result.iterations.length,
          ).toBeGreaterThanOrEqual(1);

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
          ).toBe(true);

          expect(
            firstIteration.response.authority.authoritative,
          ).toBe(true);

          expect(
            firstIteration.response.authority.complete,
          ).toBe(true);

          expect(
            firstIteration.response.authority.available,
          ).toBe(true);

          expect(
            firstIteration.response.authority.state,
          ).toBe(
            "AUTHORITATIVE",
          );

          expect(
            firstIteration.response.fileEvidenceContent,
          ).toBeTypeOf("string");

          expect(
            firstIteration.response.fileEvidenceContent?.length,
          ).toBeGreaterThan(0);

          expect(
            firstIteration.response.decisionContext?.evidence,
          ).toBeDefined();

          expect(
            firstIteration.response.decisionContext?.evidence.fileEvidenceContent,
          ).toBe(
            firstIteration.response.fileEvidenceContent,
          );

          expect(
            firstIteration.response.decisionContext,
          ).toBeDefined();

          expect(
            firstIteration.response.decisionContext?.kind,
          ).toBe(
            "COUNCIL_DECISION_CONTEXT",
          );

          expect(
            firstIteration.response.decisionContext?.evidence,
          ).toBeDefined();

          expect(
            result.status,
          ).toBe(
            "COMPLETED",
          );

          expect(
            queue.size(),
          ).toBe(0);
        } finally {
          contextSpy.mockRestore();

          void originalContext;
        }
       },
  30_000,
);
  },
);