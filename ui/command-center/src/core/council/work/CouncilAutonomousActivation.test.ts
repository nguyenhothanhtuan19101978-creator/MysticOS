import {
  describe,
  expect,
  it,
  beforeEach,
} from "vitest";

import {
  councilAutonomousActivation,
} from "./CouncilAutonomousActivation";

import {
  securityContextManager,
} from "../../security/context/SecurityContextManager";

import {
  createTestSecurityContext,
} from "../../security/context/__tests__/createTestSecurityContext";
import { bootCommunication } from "../../kernel/boot/bootCommunication";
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
  },
);


