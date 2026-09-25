import {
  describe,
  expect,
  it,
  beforeEach,
} from "vitest";

import {
  CouncilAutonomousActivation,
} from "./CouncilAutonomousActivation";

import {
  securityContextManager,
} from "../../security/context/SecurityContextManager";

import {
  createTestSecurityContext,
} from "../../security/context/__tests__/createTestSecurityContext";

import {
  bootCommunication,
} from "../../kernel/boot/bootCommunication";

import {
  CouncilWorkIntentQueue,
} from "./CouncilWorkIntentSource";

import {
  councilAutonomousActivation,
} from "./CouncilAutonomousActivation";

import {
  CouncilWorkLifecycleRuntime,
} from "./CouncilWorkLifecycleRuntime";

describe(
  "Council Autonomous Activation",
  () => {

    beforeEach(async () => {
      securityContextManager.clearContext();
      await bootCommunication();
    });

    it(
      "fails closed when no security context exists",
      async () => {

        const result =
          await councilAutonomousActivation.activate({
            requester:
              "COUNCIL-AUTONOMOUS-ACTIVATION-TEST",

            workId:
              "MCK-COUNCIL-AUTONOMOUS-ACTIVATION-DENY-001",

            objective:
              "Prove autonomous Council activation requires security.",

            question:
              "Can Council autonomous activation start without a security context?",

            checkpoint:
              "MCK-COUNCIL-AUTONOMOUS-ACTIVATION-DENY-001",

            securityContext:
              createTestSecurityContext(),
          });

        expect(
          result.activated,
        ).toBe(false);

        expect(
          result.result,
        ).toBeNull();

        expect(
          result.reason,
        ).toContain(
          "no security context",
        );
      },
    );

    it(
      "uses the authoritative security context and records Council Work lifecycle",
      async () => {

        const context =
          createTestSecurityContext();

        securityContextManager.setContext(
          context,
        );

        const lifecycle =
          new CouncilWorkLifecycleRuntime();

        const activation =
          new CouncilAutonomousActivation(
            undefined,
            lifecycle,
          );

        const workId =
          "MCK-COUNCIL-AUTONOMOUS-ACTIVATION-001";

        const result =
          await activation.activate({
            requester:
              "COUNCIL-AUTONOMOUS-ACTIVATION-TEST",

            workId,

            objective:
              "Prove autonomous Council activation reaches the Council Work loop.",

            question:
              "Can autonomous Council activation enter the production Council Work loop?",

            checkpoint:
              workId,

            securityContext:
              context,

            maxIterations:
              1,
          });

        expect(
          result.activated,
        ).toBe(true);

        expect(
          result.result,
        ).not.toBeNull();

        expect(
          result.result?.kind,
        ).toBe(
          "COUNCIL_WORK",
        );

        expect(
          result.result?.workId,
        ).toBe(
          workId,
        );

        const lifecycleState =
          lifecycle.get(workId);

        expect(
          lifecycleState,
        ).not.toBeNull();

        expect(
          lifecycleState?.state,
        ).toBe(
          result.result?.status === "COMPLETED"
            ? "COMPLETED"
            : "BLOCKED",
        );

        expect(
          lifecycleState?.updatedAt,
        ).toEqual(
          expect.any(String),
        );
      },
    );

    it(
      "autonomously consumes a producer-published intent and enters the Council Work loop",
      async () => {

        const context =
          createTestSecurityContext();

        securityContextManager.setContext(
          context,
        );

        const intentQueue =
          new CouncilWorkIntentQueue();

        const lifecycle =
          new CouncilWorkLifecycleRuntime();

        const activation =
          new CouncilAutonomousActivation(
            intentQueue,
            lifecycle,
          );

        const workId =
          "MCK-COUNCIL-AUTONOMOUS-WORK-001";

        intentQueue.publish({
          intentId:
            workId,

          requester:
            "COUNCIL-AUTONOMOUS-PRODUCER",

          objective:
            "Prove Council can autonomously consume published work.",

          question:
            "Can Council obtain work from the producer without a user invoking GET_BICANH_COUNCIL_WORK?",

          checkpoint:
            workId,
        });

        const result =
          await activation.activateNext();

        expect(
          result.activated,
        ).toBe(true);

        expect(
          result.result,
        ).not.toBeNull();

        expect(
          result.result?.kind,
        ).toBe(
          "COUNCIL_WORK",
        );

        expect(
          result.result?.workId,
        ).toBe(
          workId,
        );

        expect(
          intentQueue.size(),
        ).toBe(0);

        const lifecycleState =
          lifecycle.get(workId);

        expect(
          lifecycleState,
        ).not.toBeNull();

        expect(
          lifecycleState?.state,
        ).toBe(
          result.result?.status === "COMPLETED"
            ? "COMPLETED"
            : "BLOCKED",
        );
      },
    );
  },
);