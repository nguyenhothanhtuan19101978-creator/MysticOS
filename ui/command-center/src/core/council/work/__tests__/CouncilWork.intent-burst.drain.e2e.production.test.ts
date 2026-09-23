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

  while (getResults().length < expectedCount) {
    if (Date.now() - startedAt >= timeoutMs) {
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
  "MCK-COUNCIL-PRODUCTION-INTENT-BURST-DRAIN-E2E",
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

      while (councilWorkIntentQueue.size() > 0) {
        void councilWorkIntentQueue.getNextIntent();
      }
    });

    it(
      "drains a production intent burst in FIFO order through one autonomous runtime",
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
          activation.activateNext.bind(activation);

        const activationResults:
          CouncilAutonomousActivationResult[] =
          [];

        const activationWorkIds: string[] = [];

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

                if (result.result) {
                  activationWorkIds.push(
                    result.result.workId,
                  );
                }

                return result;
              },
            );

        const runtime =
          new CouncilAutonomousWorkRuntime({
            activation,
          });

        const validResource =
          "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt";

        const invalidResource =
          "http://localhost:5173/evidence/DOES-NOT-EXIST-BURST-002.txt";

        const publishIntent = (
          intentId: string,
          checkpoint: string,
          resource: string,
        ): void => {
          councilWorkIntentQueue.publish({
            intentId,
            requester:
              "COUNCIL-INTENT-BURST-E2E",
            objective:
              `Drain production intent burst: ${checkpoint}`,
            question:
              `Can Council autonomously process ${checkpoint}?`,
            checkpoint,
            resource,
          });
        };

        try {

          /*
           * Publish the entire burst before runtime startup.
           *
           * This removes timing ambiguity: all five intents
           * must already exist in the FIFO source when the
           * autonomous runtime begins processing.
           */
          publishIntent(
            "COUNCIL-BURST-001",
            "BURST-SUCCESS-001",
            validResource,
          );

          publishIntent(
            "COUNCIL-BURST-002",
            "BURST-FAILURE-002",
            invalidResource,
          );

          publishIntent(
            "COUNCIL-BURST-003",
            "BURST-SUCCESS-003",
            validResource,
          );

          publishIntent(
            "COUNCIL-BURST-004",
            "BURST-SUCCESS-004",
            validResource,
          );

          publishIntent(
            "COUNCIL-BURST-005",
            "BURST-FAILURE-005",
            invalidResource,
          );

          expect(
            councilWorkIntentQueue.size(),
          ).toBe(5);

          /*
           * One runtime instance processes the entire burst.
           */
          runtime.start();

          expect(
            runtime.isRunning(),
          ).toBe(true);

          await waitForActivationCount(
            () => activationResults,
            5,
            60000,
          );

          /*
           * Every intent must have been activated.
           */
          expect(
            activationSpy,
          ).toHaveBeenCalledTimes(5);

          expect(
            activationResults,
          ).toHaveLength(5);

          /*
           * FIFO order must be preserved.
           */
          expect(
            activationWorkIds,
          ).toEqual([
            "COUNCIL-BURST-001",
            "COUNCIL-BURST-002",
            "COUNCIL-BURST-003",
            "COUNCIL-BURST-004",
            "COUNCIL-BURST-005",
          ]);

          /*
           * Expected production outcome sequence.
           */
          expect(
            activationResults.map(
              (entry) => entry.result?.status,
            ),
          ).toEqual([
            "COMPLETED",
            "BLOCKED",
            "COMPLETED",
            "COMPLETED",
            "BLOCKED",
          ]);

          /*
           * Successful works must retain the full
           * production evidence ? authority ? decision
           * chain.
           */
          for (const index of [0, 2, 3]) {
            const result =
              activationResults[index].result;

            expect(result).not.toBeNull();

            expect(
              result?.finalResponse,
            ).not.toBeNull();

            expect(
              result?.finalResponse?.evidenceAvailable,
            ).toBe(true);

            expect(
              result?.finalResponse?.authority.authoritative,
            ).toBe(true);

            expect(
              result?.finalResponse?.decisionContext,
            ).toBeDefined();
          }

          /*
           * Failures remain honest.
           */
          for (const index of [1, 4]) {
            const result =
              activationResults[index].result;

            expect(result).not.toBeNull();

            expect(
              result?.failure?.code,
            ).toBe("DAILY_WORK_FAILED");

            expect(
              result?.finalResponse,
            ).toBeNull();
          }

          /*
           * The burst must be fully drained and the
           * autonomous runtime must remain alive.
           */
          expect(
            councilWorkIntentQueue.size(),
          ).toBe(0);

          expect(
            runtime.isRunning(),
          ).toBe(true);

        } finally {
          runtime.stop();
          contextSpy.mockRestore();
        }
      },
      60000,
    );
  },
);
