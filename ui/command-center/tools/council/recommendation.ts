import { bootCommunication } from "../../src/core/kernel/boot/bootCommunication";
import { createCouncilSecurityContext } from "../../src/core/security/context/CouncilSecurityContext";
import { securityContextManager } from "../../src/core/security/context/SecurityContextManager";
import { councilAutonomousActivation } from "../../src/core/council/work/CouncilAutonomousActivation";
import { PlaywrightBrowserRuntimeOwner } from "../../src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner";
import { PlaywrightBrowserScreenshotProvider } from "../../src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider";
import {
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "../../src/test/e2e/ViteE2ERuntime";
import { RecommendationRunner } from "./recommendation/RecommendationRunner";

const TARGET_URL =
  "http://127.0.0.1:5174/e2e-reality.html";

async function main() {
  let browserRuntime:
    PlaywrightBrowserRuntimeOwner | null = null;

  try {
    console.log(
      "=== COUNCIL RECOMMENDATION: START VITE E2E RUNTIME ===",
    );

    await startViteE2ERuntime();

    console.log(
      "=== COUNCIL RECOMMENDATION: START PLAYWRIGHT ===",
    );

    browserRuntime =
      new PlaywrightBrowserRuntimeOwner({
        targetUrl: TARGET_URL,
        headless: true,
        // Restrict the CLI browser target to its local E2E server.
        allowedTargetHosts: ["127.0.0.1"],
      });

    await browserRuntime.start();

    console.log(
      "=== COUNCIL RECOMMENDATION: PLAYWRIGHT READY ===",
    );

    const browserEvidenceProvider =
      new PlaywrightBrowserScreenshotProvider({
        runtime: browserRuntime,
        targetUrl: TARGET_URL,
      });

    await bootCommunication(
      undefined,
      undefined,
      undefined,
      browserEvidenceProvider,
    );

    const context =
      createCouncilSecurityContext();

    securityContextManager.setContext(context);

    const activation =
      await councilAutonomousActivation.activate({
        requester:
          "COUNCIL-RECOMMENDATION",

        workId:
          "COUNCIL-RECOMMENDATION-001",

        objective:
          "Assess current Council system health.",

        question:
          "Assess current Council system health.",

        checkpoint:
          "COUNCIL-RECOMMENDATION-001",

        resource:
          "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

        securityContext:
          context,

        maxIterations:
          3,
      });

    if (
      !activation.activated ||
      !activation.result
    ) {
      throw new Error(
        "Council recommendation work did not activate",
      );
    }

    const result =
      await new RecommendationRunner()
        .run(activation.result);

    console.log(
      "?? MysticOS Council Recommendation",
    );

    console.log(
      JSON.stringify(
        result,
        null,
        2,
      ),
    );
  } finally {
    if (browserRuntime) {
      console.log(
        "=== COUNCIL RECOMMENDATION: STOP PLAYWRIGHT ===",
      );

      await browserRuntime.stop();
    }

    console.log(
      "=== COUNCIL RECOMMENDATION: STOP VITE E2E ===",
    );

    await stopViteE2ERuntime();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});