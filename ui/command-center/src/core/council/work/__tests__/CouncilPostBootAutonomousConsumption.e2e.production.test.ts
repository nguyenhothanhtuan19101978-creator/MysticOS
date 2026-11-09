import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import {
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "../../../../test/e2e/ViteE2ERuntime";

import {
  GenesisActivation,
} from "../../../BootSequence";

import {
  bootstrap,
} from "../../../kernel/Bootstrap";

import {
  runtimeAutonomousCivilizationDirector,
} from "../../../runtime/RuntimeAutonomousCivilizationDirector";

import {
  productionStrategicSignalRuntime,
} from "../ProductionStrategicSignalRuntime";

import {
  councilWorkIntentQueue,
} from "../CouncilWorkIntentSource";

import {
  councilAutonomousWorkRuntime,
} from "../CouncilAutonomousWorkRuntime";

import {
  councilAutonomousActivation,
} from "../CouncilAutonomousActivation";

import {
  InMemoryFencedCouncilWorkCheckpointStore,
} from "./InMemoryFencedCouncilWorkCheckpointStore";

import {
  securityContextManager,
} from "../../../security/context/SecurityContextManager";

import {
  FounderAuthenticationRuntime,
} from "../../../security/authentication/FounderAuthenticationRuntime";

import type {
  FounderAuthenticationSource,
} from "../../../security/authentication/FounderAuthenticationSource";

describe(
  "MCK-COUNCIL-POST-BOOT-AUTONOMOUS-CONSUMPTION-E2E",
  () => {
    beforeAll(async () => {
      await startViteE2ERuntime();
    });

    afterAll(async () => {
      await stopViteE2ERuntime();
    });

        beforeEach(async () => {
      await councilAutonomousWorkRuntime.stopAndDrain();

      productionStrategicSignalRuntime.clear();

      while (councilWorkIntentQueue.size() > 0) {
        void councilWorkIntentQueue.getNextIntent();
      }
    });

    afterEach(async () => {
      await councilAutonomousWorkRuntime.stopAndDrain();

      productionStrategicSignalRuntime.clear();

      while (councilWorkIntentQueue.size() > 0) {
        void councilWorkIntentQueue.getNextIntent();
      }
    });
    it(
      "carries a real post-boot production objective through autonomous Council demand",
      async () => {
        const source: FounderAuthenticationSource = {
  async authenticate() {
    return {
      authenticated: true,
      provider: "SECONDARY",
      identityId: "FOUNDER-001",
      reason: "Trusted E2E authentication",
      authenticatedAt: Date.now(),
    };
  },
};

const authenticationRuntime =
  new FounderAuthenticationRuntime(source);

const authenticationResult =
  await authenticationRuntime.activate();

expect(authenticationResult.success).toBe(true);

await bootstrap();

councilAutonomousActivation.setCheckpointStore(
  new InMemoryFencedCouncilWorkCheckpointStore(councilWorkIntentQueue),
);

await GenesisActivation();
        
        console.log(
          "[TRACE TEST SECURITY]",
          securityContextManager.getContext(),
        );

        expect(
          councilAutonomousWorkRuntime.isRunning(),
        ).toBe(true);

        console.log("[TRACE TEST] DIRECT ENTER");

        const directive =
          runtimeAutonomousCivilizationDirector.direct(
            "Autonomously inspect current Council runtime",
          );

        console.log("[TRACE TEST] DIRECT EXIT");

        expect(
          directive.objective,
        ).toBe(
          "Autonomously inspect current Council runtime",
        );

        const signal =
          productionStrategicSignalRuntime.getCurrentSignal();

        expect(signal).not.toBeNull();

        expect(signal?.objective).toBe(
          "Autonomously inspect current Council runtime",
        );

        expect(signal?.source).toBe(
          "RuntimeAutonomousCivilizationDirector",
        );

        const deadline = Date.now() + 30_000;

        while (Date.now() < deadline) {
          if (
            councilWorkIntentQueue.size() === 0 &&
            councilAutonomousWorkRuntime.isRunning()
          ) {
            break;
          }

          await new Promise(
            resolve =>
              setTimeout(resolve, 50),
          );
        }

        expect(
          councilAutonomousWorkRuntime.isRunning(),
        ).toBe(true);

        expect(
          councilWorkIntentQueue.size(),
        ).toBe(0);
      },
      30_000,
    );
  },
);
