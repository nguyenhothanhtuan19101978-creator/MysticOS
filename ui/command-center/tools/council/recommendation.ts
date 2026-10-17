import { bootCommunication } from "../../src/core/kernel/boot/bootCommunication";
import { createCouncilSecurityContext } from "../../src/core/security/context/CouncilSecurityContext";
import { securityContextManager } from "../../src/core/security/context/SecurityContextManager";
import { councilAutonomousActivation } from "../../src/core/council/work/CouncilAutonomousActivation";
import { PlaywrightBrowserRuntimeOwner } from "../../src/core/bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner";
import { PlaywrightBrowserScreenshotProvider } from "../../src/core/bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider";
import { HttpRealityProofAttestationExchange } from "../../src/core/bicanh/evidence/verification/HttpRealityProofAttestationExchange";
import { LiveCouncilBicanhRealityProofVerificationProvider } from "../../src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider";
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

    const verifierAccessToken = process.env.MYSTICOS_REALITY_ACCESS_TOKEN?.trim();
    const verifierUrl = process.env.MYSTICOS_REALITY_VERIFIER_URL?.trim();
    const expectedFingerprint =
      process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT?.trim().toLowerCase();
    const attestationPublicKey = process.env.MYSTICOS_REALITY_PUBLIC_KEY_PEM
      ?.trim()
      .replace(/\\n/g, "\n");

    if (
      !verifierAccessToken ||
      !verifierUrl ||
      !attestationPublicKey ||
      !expectedFingerprint
    ) {
      throw new Error(
        "Recommendation requires MYSTICOS_REALITY_ACCESS_TOKEN, MYSTICOS_REALITY_VERIFIER_URL, MYSTICOS_REALITY_PUBLIC_KEY_PEM, and MYSTICOS_REALITY_EXPECTED_FINGERPRINT to verify live Reality Proof",
      );
    }

    if (!/^[a-f0-9]{64}$/.test(expectedFingerprint)) {
      throw new Error(
        "MYSTICOS_REALITY_EXPECTED_FINGERPRINT must be a 64-character SHA-256 hex digest from an independently reviewed baseline",
      );
    }

    const realityProofVerifier =
      new LiveCouncilBicanhRealityProofVerificationProvider({
        targetUrl: TARGET_URL,
        attestationPublicKey,
        attestationExchange: new HttpRealityProofAttestationExchange({
          accessToken: verifierAccessToken,
          baseUrl: verifierUrl,
        }),
      });

    // Evidence-file resource and browser Reality Proof target are different
    // identities. Verify only the configured browser target; never substitute
    // the file URL from the evidence acquisition request.
    const realityProofVerificationProvider = {
      verify: () => realityProofVerifier.verify(TARGET_URL),
    };

    await bootCommunication(
      undefined,
      undefined,
      undefined,
      browserEvidenceProvider,
      realityProofVerificationProvider,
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