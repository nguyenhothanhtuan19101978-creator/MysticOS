import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "../../../test/e2e/ViteE2ERuntime";

import { queryBus } from "../../communication";

import { bootCommunication } from "../../kernel/boot/bootCommunication";

import { createTestSecurityContext } from "../../security/context/__tests__/createTestSecurityContext";

import type { CouncilBicanhRealityProofVerificationProvider } from "../../bicanh/evidence/verification/CouncilBicanhRealityProofVerificationProvider";

import type { CouncilRealityInspectionProvider } from "../../bicanh/consultation/reality/CouncilRealityInspectionProvider";
import { BrowserScreenshotRealityInterpreter } from "../../bicanh/evidence/interpretation/BrowserScreenshotRealityInterpreter";
import { BrowserScreenshotRealityObserver } from "../../bicanh/evidence/observation/BrowserScreenshotRealityObserver";
import { BrowserRealityEvidenceAssembler } from "../../bicanh/evidence/assembly/BrowserRealityEvidenceAssembler";
import { BrowserRealityEvidenceConsumer } from "../../bicanh/evidence/consumer/BrowserRealityEvidenceConsumer";
import { DefaultBrowserRealityProofArtifactBuilder } from "../../bicanh/evidence/artifact/BrowserRealityProofArtifactBuilder";

import type { CouncilWorkResult } from "./CouncilWorkContract";

import { PlaywrightBrowserRuntimeOwner } from "../../bicanh/evidence/runtime/PlaywrightBrowserRuntimeOwner";
import { PlaywrightBrowserScreenshotProvider } from "../../bicanh/evidence/screenshot/PlaywrightBrowserScreenshotProvider";
import { councilConsultationChannelRuntime } from "../../bicanh/consultation/channel/CouncilConsultationChannelRuntime";
/**
 * TEST-ONLY verifier.
 *
 * This fixture exercises orchestration with an accepted proof.
 * It is NOT production verification and MUST NOT be used as
 * evidence that a real Reality Proof is trustworthy.
 */
let testOnlyVerifierCallCount = 0;
let testBrowserRuntime: PlaywrightBrowserRuntimeOwner | null = null;
let testBrowserEvidenceProvider: PlaywrightBrowserScreenshotProvider | null =
  null;

const testOnlyRealityProofVerificationProvider: CouncilBicanhRealityProofVerificationProvider =
  {
    verify: async () => {
      testOnlyVerifierCallCount += 1;

      return {
        kind: "DURABLE_REALITY_PROOF_VERIFICATION",
        verified: true,
        integrityValid: true,
        proofValid: true,
        targetUrlValid: true,
        fingerprint: "test-reality-proof-fingerprint",
        expectedFingerprint: "test-reality-proof-fingerprint",
        verifiedAt: "2026-10-08T00:00:00.000Z",
        reasons: [
          "REALITY_PROOF_ATTESTATION_SIGNATURE_VALID",
          "TEST_REALITY_PROOF_VERIFIED",
        ],
      };
    },
  };

/**
 * TEST-ONLY inspection provider.
 *
 * It inspects the already-owned fixture browser rather than asking the Vite
 * HTTP endpoint to launch a second browser. Screenshot bytes and visible page
 * content are captured from Playwright and passed through the real
 * interpretation/observation/acceptance pipeline. This is orchestration-test
 * evidence only; it is not a production Reality Proof attestation.
 */
const testOnlyRealityInspectionProvider: CouncilRealityInspectionProvider = {
  inspect: async () => {
    const browserEvidenceProvider = testBrowserEvidenceProvider;
    if (!browserEvidenceProvider) {
      throw new Error("Test browser evidence provider was not initialized.");
    }

    await browserEvidenceProvider.waitForRenderableSurface();
    const screenshot = await browserEvidenceProvider.capture();
    const content = await browserEvidenceProvider.captureContent();

    const interpretation = new BrowserScreenshotRealityInterpreter().interpret({
      imageData: screenshot.imageData,
      mimeType: screenshot.mimeType,
      url: screenshot.url,
      title: screenshot.title,
      capturedAt: screenshot.capturedAt,
      viewport: screenshot.viewport,
    });
    const observation = new BrowserScreenshotRealityObserver().observe({
      interpretation,
    });
    const assembly = new BrowserRealityEvidenceAssembler().assemble({
      interpretation,
      observation,
    });
    const evidenceRecord = new BrowserRealityEvidenceConsumer().consume(
      assembly,
    );

    return new DefaultBrowserRealityProofArtifactBuilder().build({
      proofId: `test-only-browser-reality-${Date.now()}`,
      url: screenshot.url,
      title: screenshot.title,
      capturedAt: screenshot.capturedAt,
      content: {
        visibleText: content.visibleText,
        headings: content.headings,
        counts: content.counts,
      },
      viewport: screenshot.viewport,
      signals: observation.signals,
      screenshotPresent: interpretation.imagePresent,
      pngSignatureValid: interpretation.pngSignatureValid,
      viewportValid: interpretation.viewportValid,
      browserRealityReachable: interpretation.browserRealityReachable,
      evidenceAccepted: evidenceRecord.accepted,
    });
  },
};

const runCouncilWork = async (
  verifier?: CouncilBicanhRealityProofVerificationProvider,
): Promise<CouncilWorkResult> => {
  const browserEvidenceProvider = testBrowserEvidenceProvider;
  if (!browserEvidenceProvider) {
    throw new Error("Test browser evidence provider was not initialized.");
  }
  console.error(
    "[CHANNEL BEFORE BOOT]",
    councilConsultationChannelRuntime.isStarted(),
  );
  await bootCommunication(
    undefined,
    undefined,
    testOnlyRealityInspectionProvider,
    browserEvidenceProvider,
    verifier ?? null,
  );
  console.error(
    "[CHANNEL AFTER BOOT]",
    councilConsultationChannelRuntime.isStarted(),
  );

  console.error("[TEST-ONLY VERIFIER CALL COUNT]", testOnlyVerifierCallCount);
  const securityContext = createTestSecurityContext();

  return queryBus.executeAsync<CouncilWorkResult>({
    name: "GET_BICANH_COUNCIL_WORK",
    payload: {
      requester: "COUNCIL-AUTONOMOUS-EVIDENCE-DECISION-CONTEXT-TEST",

      workId: "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-WORK-016.3",

      objective:
        "Acquire authoritative evidence, inspect incomplete Reality, and autonomously complete the canonical decision context.",

      question:
        "Can Council autonomously complete its decision context after Reality inspection?",

      checkpoint: "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-WORK-016.3",

      resource:
        "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

      securityContext,

      maxIterations: 3,
    },
  });
};

describe("MCK-BI-CANH-AUTONOMOUS-EVIDENCE-WORK-016.3 — Council decision context", () => {
  beforeAll(async () => {
    await startViteE2ERuntime();

    const targetUrl = process.env.MYSTICOS_REALITY_TARGET_URL;
    const allowedTargetHosts = (
      process.env.MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS ?? ""
    )
      .split(",")
      .map((host) => host.trim())
      .filter(Boolean);

    if (!targetUrl || allowedTargetHosts.length === 0) {
      throw new Error(
        "E2E Reality target URL and host allowlist must be configured.",
      );
    }

    const runtime = new PlaywrightBrowserRuntimeOwner({
      targetUrl,
      headless: true,
      allowedTargetHosts,
      diagnosticLabel: "fixture-browser",
    });

    testBrowserRuntime = runtime;
    await runtime.start();
    const surfaceWaitStartedAt = Date.now();
    const realityExecutionMarkers = [
      "IMPORTS COMPLETE",
      "ROOT BEFORE RENDER",
      "BEFORE CREATE ROOT",
      "REACT ROOT CREATED",
      "RENDER CALLED",
      "DOM POLL",
      "REALITY READY OBSERVED",
      "UNMOUNT LISTENER REGISTERED",
    ];

    runtime.page().on("console", (message) => {
      const text = message.text();

      if (
        message.type() === "log" &&
        realityExecutionMarkers.some((marker) => text.includes(marker))
      ) {
        console.log("=== REALITY TARGET EXECUTION TIMING ===", {
          elapsedMs: Date.now() - surfaceWaitStartedAt,
          text,
        });
      }
    });

    console.log("=== E2E FIXTURE BROWSER: SURFACE WAIT START ===", {
      diagnosticLabel: "fixture-browser",
      timeoutMs: 15000,
    });
    await runtime.page().waitForSelector("[data-reality-3d-surface]", {
      state: "visible",
      timeout: 15000,
    });
    console.log("=== E2E FIXTURE BROWSER: SURFACE WAIT COMPLETE ===", {
      diagnosticLabel: "fixture-browser",
      elapsedMs: Date.now() - surfaceWaitStartedAt,
    });
    testBrowserEvidenceProvider = new PlaywrightBrowserScreenshotProvider({
      runtime,
      diagnosticLabel: "fixture-browser",
    });
  }, 45000);

  afterAll(async () => {
    const runtime = testBrowserRuntime;
    testBrowserRuntime = null;
    testBrowserEvidenceProvider = null;

    try {
      await runtime?.stop();
    } finally {
      await stopViteE2ERuntime();
    }
  }, 45000);

  it("completes autonomous continuation with an explicitly TEST-ONLY verifier", async () => {
    const result = await runCouncilWork(
      testOnlyRealityProofVerificationProvider,
    );
    console.log("[TEST-ONLY VERIFIER DIAGNOSTICS]", {
      callCount: testOnlyVerifierCallCount,
      targetSelection: "trusted server-side configuration",
    });
    expect(result).toBeDefined();
    expect(result).not.toBeNull();
    expect(result.kind).toBe("COUNCIL_WORK");
    expect(result.iterations.length).toBeGreaterThanOrEqual(2);

    const inspectionIteration = result.iterations.find(
      (iteration) => iteration.continuation?.action === "INSPECT-REALITY",
    );

    expect(inspectionIteration).toBeDefined();
    expect(inspectionIteration?.continuation?.request).toBeDefined();

    const finalIteration = result.iterations[result.iterations.length - 1];

    expect(finalIteration).toBeDefined();

    expect(
      finalIteration?.response.decisionContext?.realityInspection?.status,
    ).toBe("PASS");

    expect(
      finalIteration?.response.decisionContext?.realityInspection?.observations
        .length,
    ).toBeGreaterThan(0);

    console.log("[FINAL DECISION CONTEXT DIAGNOSTICS]", {
      assessment: finalIteration?.response.decisionContext?.evidence.assessment,

      evidenceDecisionReady:
        finalIteration?.response.decisionContext?.evidence.decisionReady,

      realityDiagnostics:
        finalIteration?.response.decisionContext?.evidence.realityDiagnostics,

      dashboardSnapshotAvailable:
        finalIteration?.response.decisionContext?.evidence.dashboardSnapshot !=
        null,

      fileEvidenceContentAvailable: Boolean(
        finalIteration?.response.decisionContext?.evidence.fileEvidenceContent?.trim(),
      ),

      codeEvidenceAvailable:
        finalIteration?.response.decisionContext?.evidence.codeEvidence != null,

      councilDecisionReady:
        finalIteration?.response.decisionContext?.decisionReady,

      inspectionStatus:
        finalIteration?.response.decisionContext?.realityInspection?.status,

      verifierCallCount: testOnlyVerifierCallCount,
    });

    expect(finalIteration?.response.decisionContext?.decisionReady).toBe(true);

    expect(finalIteration?.continuation).toBeNull();
    expect(result.status).toBe("COMPLETED");
  }, 60000);

  it("blocks autonomous evidence work when no Reality Proof verifier is configured", async () => {
    const result = await runCouncilWork();

    expect(result.kind).toBe("COUNCIL_WORK");
    expect(result.status).toBe("BLOCKED");
    expect(result.failure).toBeDefined();
    expect(result.failure?.code).toBe("DAILY_WORK_FAILED");
    expect(result.finalResponse).toBeNull();
    expect(result.iterations).toHaveLength(0);

    // This case fails closed during evidence acquisition, before any
    // Reality Inspection continuation is executed. It does not claim that
    // an inspection ran or passed without a verifier.
  }, 30000);
});
