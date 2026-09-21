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
      "uses the authoritative security context when valid",
      async () => {

        const context =
          createTestSecurityContext();

        securityContextManager.setContext(
          context,
        );

        const result =
          await councilAutonomousActivation.activate({
            requester:
              "COUNCIL-AUTONOMOUS-ACTIVATION-TEST",

            workId:
              "MCK-COUNCIL-AUTONOMOUS-ACTIVATION-001",

            objective:
              "Prove autonomous Council activation reaches the Council Work loop.",

            question:
              "Can autonomous Council activation enter the production Council Work loop?",

            checkpoint:
              "MCK-COUNCIL-AUTONOMOUS-ACTIVATION-001",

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
          "MCK-COUNCIL-AUTONOMOUS-ACTIVATION-001",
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

        const activation =
          new CouncilAutonomousActivation(
            intentQueue,
          );

        intentQueue.publish({
          intentId:
            "MCK-COUNCIL-AUTONOMOUS-WORK-001",

          requester:
            "COUNCIL-AUTONOMOUS-PRODUCER",

          objective:
            "Prove Council can autonomously consume published work.",

          question:
            "Can Council obtain work from the producer without a user invoking GET_BICANH_COUNCIL_WORK?",

          checkpoint:
            "MCK-COUNCIL-AUTONOMOUS-WORK-001",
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
          "MCK-COUNCIL-AUTONOMOUS-WORK-001",
        );

        expect(
          intentQueue.size(),
        ).toBe(0);
      },
    );
  },
);