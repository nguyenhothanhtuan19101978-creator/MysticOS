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
  "MCK-COUNCIL-PRODUCTION-LONG-RUNNING-AUTONOMY-E2E",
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
      "keeps one autonomous runtime alive across repeated completion, failure, and recovery",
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

        const validResource =
          "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt";

        const invalidResource =
          "http://localhost:5173/evidence/DOES-NOT-EXIST-LONG-RUNNING-001.txt";

        const publishIntent = (
          intentId: string,
          checkpoint: string,
          resource: string,
        ): void => {
          councilWorkIntentQueue.publish({
            intentId,
            requester:
              "COUNCIL-LONG-RUNNING-AUTONOMY-E2E",
            objective:
              `Prove long-running autonomous continuity: ${checkpoint}`,
            question:
              `Can one runtime continue autonomous work through ${checkpoint}?`,
            checkpoint,
            resource,
          });
        };

        try {

          /*
           * One runtime instance is started once and remains
           * alive for the entire production-boundary sequence.
           */
          runtime.start();

          expect(runtime.isRunning()).toBe(true);

          /*
           * #1 — successful production work.
           */
          publishIntent(
            "COUNCIL-LONG-RUNNING-001-SUCCESS",
            "LONG-RUNNING-SUCCESS-001",
            validResource,
          );

          await waitForActivationCount(
            () => activationResults,
            1,
          );

          expect(
            activationResults[0].activated,
          ).toBe(true);

          expect(
            activationResults[0].result?.status,
          ).toBe("COMPLETED");

          expect(
            activationResults[0].result?.finalResponse,
          ).not.toBeNull();

          expect(
            activationResults[0].result?.finalResponse?.evidenceAvailable,
          ).toBe(true);

          expect(
            activationResults[0].result?.finalResponse?.authority.authoritative,
          ).toBe(true);

          expect(
            activationResults[0].result?.finalResponse?.decisionContext,
          ).toBeDefined();

          expect(runtime.isRunning()).toBe(true);
          expect(councilWorkIntentQueue.size()).toBe(0);

          /*
           * #2 — honest failure. The runtime must survive it.
           */
          publishIntent(
            "COUNCIL-LONG-RUNNING-002-FAILURE",
            "LONG-RUNNING-FAILURE-002",
            invalidResource,
          );

          await waitForActivationCount(
            () => activationResults,
            2,
          );

          expect(
            activationResults[1].activated,
          ).toBe(true);

          expect(
            activationResults[1].result?.status,
          ).toBe("BLOCKED");

          expect(
            activationResults[1].result?.failure?.code,
          ).toBe("DAILY_WORK_FAILED");

          expect(
            activationResults[1].result?.finalResponse,
          ).toBeNull();

          expect(runtime.isRunning()).toBe(true);
          expect(councilWorkIntentQueue.size()).toBe(0);

          /*
           * #3 — recovery through a new demand.
           */
          publishIntent(
            "COUNCIL-LONG-RUNNING-003-SUCCESS",
            "LONG-RUNNING-SUCCESS-003",
            validResource,
          );

          await waitForActivationCount(
            () => activationResults,
            3,
          );

          expect(
            activationResults[2].activated,
          ).toBe(true);

          expect(
            activationResults[2].result?.status,
          ).toBe("COMPLETED");

          expect(
            activationResults[2].result?.finalResponse?.evidenceAvailable,
          ).toBe(true);

          expect(
            activationResults[2].result?.finalResponse?.authority.authoritative,
          ).toBe(true);

          expect(
            activationResults[2].result?.finalResponse?.decisionContext,
          ).toBeDefined();

          expect(runtime.isRunning()).toBe(true);
          expect(councilWorkIntentQueue.size()).toBe(0);

          /*
           * #4 — another independent failure.
           * This proves recovery was not a one-shot accident.
           */
          publishIntent(
            "COUNCIL-LONG-RUNNING-004-FAILURE",
            "LONG-RUNNING-FAILURE-004",
            invalidResource,
          );

          await waitForActivationCount(
            () => activationResults,
            4,
          );

          expect(
            activationResults[3].activated,
          ).toBe(true);

          expect(
            activationResults[3].result?.status,
          ).toBe("BLOCKED");

          expect(
            activationResults[3].result?.failure?.code,
          ).toBe("DAILY_WORK_FAILED");

          expect(
            activationResults[3].result?.finalResponse,
          ).toBeNull();

          expect(runtime.isRunning()).toBe(true);
          expect(councilWorkIntentQueue.size()).toBe(0);

          /*
           * #5 — second recovery after the second failure.
           */
          publishIntent(
            "COUNCIL-LONG-RUNNING-005-SUCCESS",
            "LONG-RUNNING-SUCCESS-005",
            validResource,
          );

          await waitForActivationCount(
            () => activationResults,
            5,
          );

          expect(
            activationResults[4].activated,
          ).toBe(true);

          expect(
            activationResults[4].result?.status,
          ).toBe("COMPLETED");

          expect(
            activationResults[4].result?.finalResponse,
          ).not.toBeNull();

          expect(
            activationResults[4].result?.finalResponse?.evidenceAvailable,
          ).toBe(true);

          expect(
            activationResults[4].result?.finalResponse?.authority.authoritative,
          ).toBe(true);

          expect(
            activationResults[4].result?.finalResponse?.decisionContext,
          ).toBeDefined();

          /*
           * Final continuity invariants.
           */
          expect(runtime.isRunning()).toBe(true);

          expect(
            councilWorkIntentQueue.size(),
          ).toBe(0);

          expect(
            activationSpy,
          ).toHaveBeenCalledTimes(5);

          expect(
            activationResults.map(
              (entry) => entry.result?.status,
            ),
          ).toEqual([
            "COMPLETED",
            "BLOCKED",
            "COMPLETED",
            "BLOCKED",
            "COMPLETED",
          ]);

        } finally {
          runtime.stop();
          contextSpy.mockRestore();
        }
      },
      60000,
    );
  },
);
