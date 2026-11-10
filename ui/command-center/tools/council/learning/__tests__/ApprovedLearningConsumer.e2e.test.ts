import { describe, expect, it, vi } from "vitest";

import fs from "fs";
import os from "os";
import path from "path";

import { ApprovedLearningConsumer } from "../ApprovedLearningConsumer";
import { ProposalStorage } from "../ProposalStorage";
import { CouncilAutonomousActivation } from "../../../../src/core/council/work/CouncilAutonomousActivation";
import { CouncilWorkIntentQueue } from "../../../../src/core/council/work/CouncilWorkIntentSource";
import { InMemoryFencedCouncilWorkCheckpointStore } from "../../../../src/core/council/work/__tests__/InMemoryFencedCouncilWorkCheckpointStore";
import { securityContextManager } from "../../../../src/core/security/context/SecurityContextManager";
import { bootCommunication } from "../../../../src/core/kernel/boot/bootCommunication";
import type { CouncilRealityInspectionProvider } from "../../../../src/core/bicanh/consultation/reality/CouncilRealityInspectionProvider";
import type { BrowserRealityProofArtifact } from "../../../../src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactContract";
import { NodeCouncilBicanhEvidenceFileProvider } from "../../../../src/core/bicanh/evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
import type { CouncilBicanhRealityProofVerificationProvider } from "../../../../src/core/bicanh/evidence/verification/CouncilBicanhRealityProofVerificationProvider";
import { createTestSecurityContext } from "../../../../src/core/security/context/__tests__/createTestSecurityContext";
import type { CouncilWorkResult } from "../../../../src/core/council/work/CouncilWorkContract";

/**
 * TEST-ONLY verifier for the learning orchestration test.
 * This fixture does NOT establish real browser Reality Proof trust.
 */
const testOnlyRealityProofVerificationProvider: CouncilBicanhRealityProofVerificationProvider =
  {
    verify: async () => {
      const proof = {
        kind: "DURABLE_REALITY_PROOF_VERIFICATION" as const,
        verified: true,
        integrityValid: true,
        proofValid: true,
        targetUrlValid: true,
        fingerprint: "test-reality-proof-fingerprint",
        expectedFingerprint: "test-reality-proof-fingerprint",
        verifiedAt: new Date().toISOString(),
        reasons: [
          "TEST_REALITY_PROOF_VERIFIED",
          "REALITY_PROOF_ATTESTATION_SIGNATURE_VALID",
        ],
      };

      console.log("TEST_ONLY_PROOF", JSON.stringify(proof));
      return proof;
    },
  };

describe("Family A.1 — Approved Learning E2E", () => {
  it(
    "executes Founder-approved learning through the canonical Council Work pipeline without Founder evidence",
    async () => {
      // Supply an observable DOM surface so the test exercises the evidence
      // pipeline instead of failing on an empty jsdom page.
      document.body.innerHTML = `
        <main data-mystic-reality="true">
          <h1>Council Learning E2E</h1>
          <p>Evidence runtime fixture</p>
        </main>
      `;

      // Inject the provider into the exact invocation instance owned by bootCommunication.
      // Spying on the exported singleton would not affect the separately constructed instance.
      const realityInspectionProvider: CouncilRealityInspectionProvider = {
        inspect: vi.fn(async (): Promise<BrowserRealityProofArtifact> => ({
          kind: "BROWSER_REALITY_PROOF_ARTIFACT",
          version: "1.0",
          proofId: "TEST_COUNCIL_REALITY_PROOF",
          valid: true,
          source: "REAL_BROWSER_SCREENSHOT",
          url: "test://council-reality",
          title: "Council reality inspection test fixture",
          capturedAt: new Date().toISOString(),
          content: {
            visibleText: "Council reality inspection test fixture",
            headings: ["TEST_COUNCIL_REALITY"],
            counts: {
              headings: 1,
              interactive: 0,
              totalElements: 1,
            },
          },
          viewport: { width: 1280, height: 720 },
          realityState: "OBSERVED",
          confidence: "HIGH",
          signals: ["TEST_ONLY_REALITY_INSPECTION"],
          proof: {
            screenshotPresent: true,
            pngSignatureValid: true,
            viewportValid: true,
            browserRealityReachable: true,
            evidenceAccepted: true,
          },
        })),
      };

      const workLoop = await bootCommunication(
        new NodeCouncilBicanhEvidenceFileProvider(),
        undefined,
        realityInspectionProvider,
        undefined,
        testOnlyRealityProofVerificationProvider,
      );

      const securityContext = createTestSecurityContext();
      const contextSpy = vi
        .spyOn(securityContextManager, "getContext")
        .mockReturnValue(securityContext);

      const tempDirectory = fs.mkdtempSync(
        path.join(os.tmpdir(), "mysticos-family-a1-"),
      );
      const storage = new ProposalStorage(tempDirectory);
      const queue = new CouncilWorkIntentQueue();
      workLoop.setCheckpointStore(
        new InMemoryFencedCouncilWorkCheckpointStore(queue),
      );
      const approvedId = "TEST-FAMILY-A1-" + Date.now();

      try {
        storage.save({
          id: approvedId,
          createdAt: new Date().toISOString(),
          proposal: {
            sourceSession: "TEST-FAMILY-A1",
            lessons: ["Verify runtime before registration"],
            improvementAreas: ["Strengthen self-learning loop"],
            recommendations: ["Continue operational verification"],
            requiresFounderApproval: true,
          },
          status: "APPROVED",
          decision: {
            decision: "APPROVED",
            decidedBy: "FOUNDER",
            decidedAt: new Date().toISOString(),
          },
        });

        const consumer = new ApprovedLearningConsumer(storage, queue);
        const published = consumer.publishApprovedLearning();

        expect(published).toBe(1);
        expect(queue.size()).toBe(1);

        const activation = new CouncilAutonomousActivation(
          queue,
          undefined,
          workLoop,
        );
        const activationResult = await activation.activateNext();

        expect(activationResult.activated).toBe(true);
        expect(activationResult.result).not.toBeNull();

        const result = activationResult.result as CouncilWorkResult;

        expect(result.kind).toBe("COUNCIL_WORK");
        expect(result.workId).toBe(`LEARNING-${approvedId}`);
        expect(
          result.status,
          JSON.stringify(
            {
              status: result.status,
              failure: result.failure ?? null,
              finalResponse: result.finalResponse,
              iterations: result.iterations.map((iteration) => ({
                index: iteration.index,
                response: iteration.response,
                continuation: iteration.continuation
                  ? {
                      action: iteration.continuation.action,
                      sourceNextWorkId: iteration.continuation.sourceNextWorkId,
                    }
                  : null,
              })),
            },
            null,
            2,
          ),
        ).toBe("COMPLETED");
        expect(result.iterations.length).toBeGreaterThanOrEqual(1);
        expect(queue.size()).toBe(0);

        // Polling the same approved proposal after completion must remain idempotent.
        expect(consumer.publishApprovedLearning()).toBe(0);
        expect(queue.size()).toBe(0);
      } finally {
        contextSpy.mockRestore();

        fs.rmSync(tempDirectory, {
          recursive: true,
          force: true,
        });
      }
    },
  );
});
