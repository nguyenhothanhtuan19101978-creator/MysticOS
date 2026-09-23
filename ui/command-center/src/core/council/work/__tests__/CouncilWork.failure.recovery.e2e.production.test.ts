import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "../../../../test/e2e/ViteE2ERuntime";

import {
  CouncilAutonomousWorkRuntime,
} from "../CouncilAutonomousWorkRuntime";

import {
  CouncilAutonomousActivation,
  type CouncilAutonomousActivationResult,
} from "../CouncilAutonomousActivation";

import {
  councilWorkIntentQueue,
} from "../CouncilWorkIntentSource";

import {
  securityContextManager,
} from "../../../security/context/SecurityContextManager";

import {
  bootCommunication,
} from "../../../kernel/boot/bootCommunication";

import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";


async function waitForActivationCount(
  getResults: () => CouncilAutonomousActivationResult[],
  expectedCount: number,
  timeoutMs = 30000,
): Promise<void> {
  const startedAt = Date.now();

  while (
    getResults().length < expectedCount
  ) {
    if (
      Date.now() - startedAt >= timeoutMs
    ) {
      throw new Error(
        `Timed out waiting for ${expectedCount} autonomous activation results`,
      );
    }

    await new Promise<void>((resolve) => {
      setTimeout(resolve, 10);
    });
  }
}


describe(
  "MCK-COUNCIL-PRODUCTION-FAILURE-RECOVERY-E2E",
  () => {

    beforeAll(async () => {
      await startViteE2ERuntime();
      await bootCommunication();
    });

    afterAll(async () => {
      await stopViteE2ERuntime();
    });

    beforeEach(() => {
      vi.restoreAllMocks();

      while (
        councilWorkIntentQueue.size() > 0
      ) {
        void councilWorkIntentQueue
          .getNextIntent();
      }
    });

    it(
      "recovers autonomously through a new intent after an honest production-boundary failure",
      async () => {

        const securityContext =
          createTestSecurityContext();

        const contextSpy =
          vi
            .spyOn(
              securityContextManager,
              "getContext",
            )
            .mockReturnValue(
              securityContext,
            );

        const activation =
          new CouncilAutonomousActivation(
            councilWorkIntentQueue,
          );

        const originalActivateNext =
          activation.activateNext.bind(
            activation,
          );

        const activationResults:
          CouncilAutonomousActivationResult[] =
          [];

        const activationSpy =
          vi
            .spyOn(
              activation,
              "activateNext",
            )
            .mockImplementation(
              async () => {
                const result =
                  await originalActivateNext();

                activationResults.push(result);

                return result;
              },
            );

        const runtime =
          new CouncilAutonomousWorkRuntime({
            activation,
          });

        try {

          runtime.start();

          /*
           * First intent intentionally points to
           * unavailable authoritative evidence.
           */
          councilWorkIntentQueue.publish({
            intentId:
              "COUNCIL-PHASE4-RECOVERY-FAILURE-001",

            requester:
              "COUNCIL-PHASE4-RECOVERY-E2E",

            objective:
              "Prove autonomous recovery after evidence failure",

            question:
              "Can Council recover after authoritative evidence is unavailable?",

            checkpoint:
              "PHASE4-RECOVERY-FAILURE",

            resource:
              "http://localhost:5173/evidence/DOES-NOT-EXIST-PHASE4-RECOVERY-001.txt",
          });

          await waitForActivationCount(
            () => activationResults,
            1,
          );

          const failedActivation =
            activationResults[0];

          expect(
            failedActivation.activated,
          ).toBe(true);

          expect(
            failedActivation.result,
          ).not.toBeNull();

          expect(
            failedActivation.result?.status,
          ).toBe("BLOCKED");

          expect(
            failedActivation.result?.failure?.code,
          ).toBe("DAILY_WORK_FAILED");

          expect(
            failedActivation.result?.finalResponse,
          ).toBeNull();

          /*
           * Failure must not leave the first
           * intent pending.
           */
          expect(
            councilWorkIntentQueue.size(),
          ).toBe(0);

          /*
           * Second intent represents a new autonomous
           * demand after the failure.
           */
          councilWorkIntentQueue.publish({
            intentId:
              "COUNCIL-PHASE4-RECOVERY-SUCCESS-001",

            requester:
              "COUNCIL-PHASE4-RECOVERY-E2E",

            objective:
              "Recover autonomous Council work",

            question:
              "Can Council continue after authoritative evidence becomes available?",

            checkpoint:
              "PHASE4-RECOVERY-SUCCESS",

            resource:
              "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
          });

          await waitForActivationCount(
            () => activationResults,
            2,
          );

          const recoveredActivation =
            activationResults[1];

          expect(
            recoveredActivation.activated,
          ).toBe(true);

          expect(
            recoveredActivation.result,
          ).not.toBeNull();

          expect(
            recoveredActivation.result?.status,
          ).toBe("COMPLETED");

          expect(
            recoveredActivation.result?.finalResponse,
          ).not.toBeNull();

          expect(
            recoveredActivation.result?.finalResponse?.evidenceAvailable,
          ).toBe(true);

          expect(
            recoveredActivation.result?.finalResponse?.authority.authoritative,
          ).toBe(true);

          expect(
            recoveredActivation.result?.finalResponse?.decisionContext,
          ).toBeDefined();

          expect(
            councilWorkIntentQueue.size(),
          ).toBe(0);

          expect(
            activationSpy,
          ).toHaveBeenCalledTimes(2);

        } finally {
          runtime.stop();
          contextSpy.mockRestore();
        }
      },
      30000,
    );
  },
);
