import { bootCommunication } from "../../src/core/kernel/boot/bootCommunication";
import { createCouncilSecurityContext } from "../../src/core/security/context/CouncilSecurityContext";
import { securityContextManager } from "../../src/core/security/context/SecurityContextManager";
import { CouncilAutonomousActivation } from "../../src/core/council/work/CouncilAutonomousActivation";
import { PlaywrightBrowserRuntimeOwner } from "../../src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner";
import { PlaywrightBrowserScreenshotProvider } from "../../src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider";
import {
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "../../src/test/e2e/ViteE2ERuntime";
import { RecommendationRunner } from "./recommendation/RecommendationRunner";
import type { CouncilBicanhRealityProofVerificationProvider } from "../../src/core/bicanh/evidence/verification/CouncilBicanhRealityProofVerificationProvider";

const TARGET_URL =
  "http://127.0.0.1:5174/e2e-reality.html";

/**
 * The recommendation CLI can be exercised with a test-only Reality Proof
 * fixture, but only when both NODE_ENV=test and the explicit opt-in flag are
 * present. Normal CLI execution never synthesizes verification: without a
 * real verification provider, the existing evidence-authority gate stays
 * fail-closed.
 */
async function resolveRealityProofVerificationProvider():
  Promise<CouncilBicanhRealityProofVerificationProvider | undefined> {
  const testFixtureRequested =
    process.env.MYSTICOS_REALITY_PROOF_CLI_TEST_FIXTURE === "true";

  if (!testFixtureRequested) {
    return undefined;
  }

  if (process.env.NODE_ENV !== "test") {
    throw new Error(
      "MYSTICOS_REALITY_PROOF_CLI_TEST_FIXTURE is allowed only when NODE_ENV=test",
    );
  }

  const { createTestRealityProofVerificationProvider } = await import(
    "../../src/core/bicanh/evidence/verification/__tests__/createTestRealityProofVerificationProvider"
  );

  return createTestRealityProofVerificationProvider();
}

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

    const realityProofVerificationProvider =
      await resolveRealityProofVerificationProvider();

    const councilWorkLoop = await bootCommunication(
      undefined,
      undefined,
      undefined,
      browserEvidenceProvider,
      realityProofVerificationProvider ?? null,
    );

    // Use the work loop configured by this boot, including the verifier
    // provider passed above. The module-level activation singleton retains
    // the default work loop created before bootCommunication runs.
    const activationRuntime = new CouncilAutonomousActivation(
      undefined,
      undefined,
      councilWorkLoop,
    );

    const context =
      createCouncilSecurityContext();

    securityContextManager.setContext(context);

    const activation =
      await activationRuntime.activate({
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