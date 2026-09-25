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
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "../../../test/e2e/ViteE2ERuntime";
import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../bicanh/evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

describe(
  "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-CONTINUITY-E2E",
  () => {
    beforeAll(async () => {
      await startViteE2ERuntime();
    });

    afterAll(async () => {
      await stopViteE2ERuntime();
    });

    it(
      "autonomously processes two separate Council intents without Founder-provided evidence",
      async () => {

        await bootCommunication(
      new NodeCouncilBicanhEvidenceFileProvider(),
    );

        const securityContext =
          createTestSecurityContext();

        const queue =
          new CouncilWorkIntentQueue();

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

          queue.publish({

            intentId:
              "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-CONTINUITY-001",

            requester:
              "COUNCIL-AUTONOMOUS-CONTINUITY-E2E",

            objective:
              "Autonomously acquire authoritative evidence and complete Council decision context.",

            question:
              "Can Council autonomously acquire evidence for the first independent intent?",

            checkpoint:
              "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-CONTINUITY-001",

            resource:
              "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
          });

          const activation =
            new CouncilAutonomousActivation(
              queue,
            );

          const firstActivation =
            await activation.activateNext();

          expect(
            firstActivation.activated,
          ).toBe(true);

          expect(
            firstActivation.result,
          ).not.toBeNull();

          const firstResult =
            firstActivation.result as CouncilWorkResult;

          expect(
            firstResult.kind,
          ).toBe(
            "COUNCIL_WORK",
          );

          expect(
            firstResult.status,
          ).toBe(
            "COMPLETED",
          );

          expect(
            firstResult.iterations.length,
          ).toBeGreaterThanOrEqual(1);

          queue.publish({

            intentId:
              "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-CONTINUITY-002",

            requester:
              "COUNCIL-AUTONOMOUS-CONTINUITY-E2E",

            objective:
              "Autonomously acquire authoritative evidence and complete Council decision context.",

            question:
              "Can Council autonomously acquire evidence for the second independent intent?",

            checkpoint:
              "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-CONTINUITY-002",

            resource:
              "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
          });

          const secondActivation =
            await activation.activateNext();

          expect(
            secondActivation.activated,
          ).toBe(true);

          expect(
            secondActivation.result,
          ).not.toBeNull();

          const secondResult =
            secondActivation.result as CouncilWorkResult;

          expect(
            secondResult.kind,
          ).toBe(
            "COUNCIL_WORK",
          );

          expect(
            secondResult.status,
          ).toBe(
            "COMPLETED",
          );

          expect(
            secondResult.iterations.length,
          ).toBeGreaterThanOrEqual(1);

          expect(
            queue.size(),
          ).toBe(0);

        } finally {

          contextSpy.mockRestore();
        }
      },
  30_000,
);
  },
);



