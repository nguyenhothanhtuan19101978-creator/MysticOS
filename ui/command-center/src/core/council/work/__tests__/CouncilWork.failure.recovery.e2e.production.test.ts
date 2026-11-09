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

import { CouncilAutonomousWorkRuntime } from "../CouncilAutonomousWorkRuntime";

import {
  CouncilAutonomousActivation,
  type CouncilAutonomousActivationResult,
} from "../CouncilAutonomousActivation";

import { IndexedDbCouncilWorkIntentQueue } from "../IndexedDbCouncilWorkIntentQueue";
import { IndexedDbCouncilWorkCheckpointStore } from "../IndexedDbCouncilWorkCheckpointStore";

import { securityContextManager } from "../../../security/context/SecurityContextManager";

import { bootCommunication } from "../../../kernel/boot/bootCommunication";
import type { CouncilWorkLoop } from "../CouncilWorkLoop";
import {
  createTestRealityProofVerificationProvider,
  prepareTestRealitySurface,
} from "../../../bicanh/evidence/verification/__tests__/createTestRealityProofVerificationProvider";

import { createTestSecurityContext } from "../../../security/context/__tests__/createTestSecurityContext";

async function waitForActivationCount(
  getResults: () => CouncilAutonomousActivationResult[],
  expectedCount: number,
  timeoutMs = 35000,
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

let testCouncilWorkLoop: CouncilWorkLoop;
let testIntentQueue!: IndexedDbCouncilWorkIntentQueue;
let testDatabaseName!: string;

describe("MCK-COUNCIL-PRODUCTION-FAILURE-RECOVERY-E2E", () => {
  beforeAll(async () => {
    await startViteE2ERuntime();
    prepareTestRealitySurface();
    testCouncilWorkLoop = await bootCommunication(
      undefined,
      undefined,
      undefined,
      undefined,
      createTestRealityProofVerificationProvider(),
    );

    testDatabaseName = `mysticos-council-failure-recovery-e2e-${globalThis.crypto.randomUUID()}`;
    testIntentQueue = new IndexedDbCouncilWorkIntentQueue({
      databaseName: testDatabaseName,
      channelName: `${testDatabaseName}:changes`,
    });
    await testIntentQueue.size();
    testCouncilWorkLoop.setCheckpointStore(
      new IndexedDbCouncilWorkCheckpointStore(testIntentQueue),
    );
  });

  afterAll(async () => {
    try {
      await stopViteE2ERuntime();
    } finally {
      testIntentQueue?.close();
      const databaseName = testDatabaseName;
      if (databaseName) {
        await new Promise<void>((resolve, reject) => {
          const request = globalThis.indexedDB.deleteDatabase(databaseName);
          request.onsuccess = () => resolve();
          request.onerror = () => reject(
            request.error ?? new Error("Unable to delete Council recovery E2E database"),
          );
          request.onblocked = () => reject(
            new Error("Council recovery E2E database deletion was blocked"),
          );
        });
      }
    }
  });

  beforeEach(async () => {
    vi.restoreAllMocks();
    expect(await testIntentQueue.size()).toBe(0);
  });

  it("recovers autonomously through a new intent after an honest production-boundary failure", async () => {
    const securityContext = createTestSecurityContext();

    const contextSpy = vi
      .spyOn(securityContextManager, "getContext")
      .mockReturnValue(securityContext);

    const activation = new CouncilAutonomousActivation(
      testIntentQueue,
      undefined,
      testCouncilWorkLoop,
    );

    const originalActivateNext = activation.activateNext.bind(activation);

    const activationResults: CouncilAutonomousActivationResult[] = [];

    const activationSpy = vi
      .spyOn(activation, "activateNext")
      .mockImplementation(async () => {
        const result = await originalActivateNext();

        activationResults.push(result);

        return result;
      });

    const runtime = new CouncilAutonomousWorkRuntime({
      activation,
    });

    try {
      runtime.start();

      /*
       * First intent intentionally points to
       * unavailable authoritative evidence.
       */
      await testIntentQueue.publish({
        intentId: "COUNCIL-PHASE4-RECOVERY-FAILURE-001",

        requester: "COUNCIL-PHASE4-RECOVERY-E2E",

        objective: "Prove autonomous recovery after evidence failure",

        question:
          "Can Council recover after authoritative evidence is unavailable?",

        checkpoint: "PHASE4-RECOVERY-FAILURE",

        resource:
          "http://localhost:5173/evidence/DOES-NOT-EXIST-PHASE4-RECOVERY-001.txt",
      });

      await waitForActivationCount(() => activationResults, 1);

      const failedActivation = activationResults[0];

      expect(failedActivation.activated).toBe(true);

      expect(failedActivation.result).not.toBeNull();

      expect(failedActivation.result?.status).toBe("BLOCKED");

      expect(failedActivation.result?.failure?.code).toBe("DAILY_WORK_FAILED");

      expect(failedActivation.result?.finalResponse).toBeNull();

      /*
       * Failure must not leave the first
       * intent pending.
       */
      expect(await testIntentQueue.size()).toBe(0);

      /*
       * Second intent represents a new autonomous
       * demand after the failure.
       */
      await testIntentQueue.publish({
        intentId: "COUNCIL-PHASE4-RECOVERY-SUCCESS-001",

        requester: "COUNCIL-PHASE4-RECOVERY-E2E",

        objective: "Recover autonomous Council work",

        question:
          "Can Council continue after authoritative evidence becomes available?",

        checkpoint: "PHASE4-RECOVERY-SUCCESS",

        resource:
          "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
      });

      await waitForActivationCount(() => activationResults, 2);

      const recoveredActivation = activationResults[1];

      expect(recoveredActivation.activated).toBe(true);

      expect(recoveredActivation.result).not.toBeNull();

      expect(recoveredActivation.result?.status).toBe("COMPLETED");

      expect(recoveredActivation.result?.finalResponse).not.toBeNull();

      expect(recoveredActivation.result?.finalResponse?.evidenceAvailable).toBe(
        true,
      );

      expect(
        recoveredActivation.result?.finalResponse?.authority.authoritative,
      ).toBe(true);

      expect(
        recoveredActivation.result?.finalResponse?.decisionContext,
      ).toBeDefined();

      expect(await testIntentQueue.size()).toBe(0);

      expect(activationSpy).toHaveBeenCalledTimes(2);
    } finally {
      try {
        await runtime.stopAndDrain();
      } finally {
        contextSpy.mockRestore();
      }
    }
  }, 45000);
});
