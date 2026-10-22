
import { describe, expect, it } from "vitest";

import { CouncilBicanhRealityAssessmentInvocation } from "../CouncilBicanhRealityAssessmentInvocation";

import type { CouncilBicanhEvidenceBundle } from "../../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import type { RealityInspectionReport } from "../../../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";

import { createTestSecurityContext } from "../../../../security/context/__tests__/createTestSecurityContext";

import { createTestRealityProofVerificationProvider } from "../../../evidence/verification/__tests__/createTestRealityProofVerificationProvider";

/**
 * Regression contract:
 * - PARTIAL is expected when Reality Proof is rejected, lacks the verified
 *   attestation marker, or contains forged/inconsistent verification data.
 * - Do not weaken these assertions to make negative cases return OBSERVED.
 * - The positive case uses a test-only verification fixture. It does not
 *   prove that a live cryptographic attestation flow reaches OBSERVED.
 */
describe("CouncilBicanhRealityAssessmentInvocation — Reality Proof authority", () => {
  it("promotes fully verified Reality Proof and passing inspection to OBSERVED", async () => {
    const invocation = new CouncilBicanhRealityAssessmentInvocation(
      createTestRealityProofVerificationProvider(),
    );

    const rejectedBundle = createObservableBundleWithRejectedRealityProof();

    const bundle: CouncilBicanhEvidenceBundle = {
      ...rejectedBundle,
      checkpoint: "REALITY-PROOF-POSITIVE",
      realityProofVerification: {
        kind: "DURABLE_REALITY_PROOF_VERIFICATION",
        verified: true,
        integrityValid: true,
        proofValid: true,
        targetUrlValid: true,
        fingerprint: "a".repeat(64),
        expectedFingerprint: "a".repeat(64),
        verifiedAt: "2026-10-12T00:00:00.000Z",
        reasons: [
          "REALITY_PROOF_ATTESTATION_SIGNATURE_VALID",
          "TEST_ONLY_REALITY_PROOF_FIXTURE",
        ],
      },
    };

    const result = await invocation.invoke({
      requester: "COUNCIL",
      checkpoint: "REALITY-PROOF-POSITIVE",
      resource: bundle.resource,
      evidenceBundle: bundle,
      realityInspection: createPassingRealityInspection(),
      securityContext: createTestSecurityContext(),
    });

    expect(result.assessment).toBe("OBSERVED");
    expect(result.severity).toBe("INFO");
  });

  it("fails closed when the requested resource differs from the bundle resource", async () => {
    const rejectedBundle = createObservableBundleWithRejectedRealityProof();

    const bundle: CouncilBicanhEvidenceBundle = {
      ...rejectedBundle,
      realityProofVerification: {
        kind: "DURABLE_REALITY_PROOF_VERIFICATION",
        verified: true,
        integrityValid: true,
        proofValid: true,
        targetUrlValid: true,
        fingerprint: "a".repeat(64),
        expectedFingerprint: "a".repeat(64),
        verifiedAt: "2026-10-12T00:00:00.000Z",
        reasons: ["REALITY_PROOF_ATTESTATION_SIGNATURE_VALID"],
      },
    };

    let verifyCalled = false;

    const verify = async () => {
      verifyCalled = true;

      return {
        kind: "DURABLE_REALITY_PROOF_VERIFICATION" as const,
        verified: true,
        integrityValid: true,
        proofValid: true,
        targetUrlValid: true,
        fingerprint: "a".repeat(64),
        expectedFingerprint: "a".repeat(64),
        verifiedAt: "2026-10-12T00:00:00.000Z",
        reasons: ["REALITY_PROOF_ATTESTATION_SIGNATURE_VALID"],
      };
    };

    const invocation = new CouncilBicanhRealityAssessmentInvocation({
      verify,
    });

    const result = await invocation.invoke({
      requester: "COUNCIL",
      checkpoint: "REALITY-PROOF-RESOURCE-MISMATCH",
      resource: "http://127.0.0.1:5173/different-resource.html",
      evidenceBundle: bundle,
      realityInspection: createPassingRealityInspection(),
      securityContext: createTestSecurityContext(),
    });

    expect(result.assessment).toBe("PARTIAL");
    expect(result.severity).toBe("WARNING");
    expect(verifyCalled).toBe(false);
  });

  it("does not trust self-reported passing flags when the provider rejects Reality Proof", async () => {
    const rejectedBundle = createObservableBundleWithRejectedRealityProof();

    // Bundle claims success, but this claim is not authoritative.
    const bundle: CouncilBicanhEvidenceBundle = {
      ...rejectedBundle,
      realityProofVerification: {
        kind: "DURABLE_REALITY_PROOF_VERIFICATION",
        verified: true,
        integrityValid: true,
        proofValid: true,
        targetUrlValid: true,
        fingerprint: "a".repeat(64),
        expectedFingerprint: "a".repeat(64),
        verifiedAt: "2026-10-12T00:00:00.000Z",
        reasons: ["REALITY_PROOF_ATTESTATION_SIGNATURE_VALID"],
      },
    };

    // The independent provider rejects the proof.
    const verify = async () => ({
      kind: "DURABLE_REALITY_PROOF_VERIFICATION" as const,
      verified: false,
      integrityValid: false,
      proofValid: false,
      targetUrlValid: false,
      fingerprint: "a".repeat(64),
      expectedFingerprint: "a".repeat(64),
      verifiedAt: "2026-10-12T00:00:00.000Z",
      reasons: ["REALITY_PROOF_REJECTED"],
    });

    const invocation = new CouncilBicanhRealityAssessmentInvocation({
      verify,
    });

    const result = await invocation.invoke({
      requester: "COUNCIL",
      checkpoint: "REALITY-PROOF-PROVIDER-AUTHORITY",
      resource: bundle.resource,
      evidenceBundle: bundle,
      realityInspection: createPassingRealityInspection(),
      securityContext: createTestSecurityContext(),
    });

    expect(result.assessment).toBe("PARTIAL");
    expect(result.severity).toBe("WARNING");
  });

  it("does not promote rejected Reality Proof to OBSERVED", async () => {
    const invocation = new CouncilBicanhRealityAssessmentInvocation();

    const bundle = createObservableBundleWithRejectedRealityProof();

    const realityInspection = createPassingRealityInspection();

    const result = await invocation.invoke({
      requester: "COUNCIL",
      checkpoint: "REALITY-PROOF-NEGATIVE",
      resource: bundle.resource,
      evidenceBundle: bundle,
      realityInspection,
      securityContext: createTestSecurityContext(),
    });

    expect(result.assessment).toBe("PARTIAL");
    expect(result.severity).toBe("WARNING");
  });

  it("does not promote a lifecycle result without a verified-attestation marker", async () => {
    const invocation = new CouncilBicanhRealityAssessmentInvocation({
      async verify() {
        return {
          kind: "DURABLE_REALITY_PROOF_VERIFICATION",
          verified: true,
          integrityValid: true,
          proofValid: true,
          targetUrlValid: true,
          fingerprint: "matching-fingerprint",
          expectedFingerprint: "matching-fingerprint",
          verifiedAt: "2026-10-12T00:00:00.000Z",
          reasons: ["REALITY_PROOF_VERIFIED"],
        };
      },
    });

    const bundle = createObservableBundleWithRejectedRealityProof();

    const result = await invocation.invoke({
      requester: "COUNCIL",
      checkpoint: "REALITY-PROOF-MISSING-ATTESTATION",
      resource: bundle.resource,
      evidenceBundle: bundle,
      realityInspection: createPassingRealityInspection(),
      securityContext: createTestSecurityContext(),
    });

    expect(result.assessment).toBe("PARTIAL");
    expect(result.severity).toBe("WARNING");
  });

  it("does not trust a prebuilt bundle with forged passing Reality Proof", async () => {
    const invocation = new CouncilBicanhRealityAssessmentInvocation();

    const originalBundle = createObservableBundleWithRejectedRealityProof();

    const forgedBundle: CouncilBicanhEvidenceBundle = {
      ...originalBundle,
      realityProofVerification: {
        kind: "DURABLE_REALITY_PROOF_VERIFICATION",
        verified: true,
        integrityValid: true,
        proofValid: true,
        targetUrlValid: false,
        fingerprint: "forged-matching-fingerprint",
        expectedFingerprint: "forged-matching-fingerprint",
        verifiedAt: "2026-10-09T00:00:00.000Z",
        reasons: ["TARGET_URL_INVALID"],
      },
    };

    const result = await invocation.invoke({
      requester: "COUNCIL",
      checkpoint: "REALITY-PROOF-FORGED",
      resource: forgedBundle.resource,
      evidenceBundle: forgedBundle,
      realityInspection: createPassingRealityInspection(),
      securityContext: createTestSecurityContext(),
    });

    expect(result.assessment).toBe("PARTIAL");
    expect(result.severity).toBe("WARNING");
  });
});

function createObservableBundleWithRejectedRealityProof(): CouncilBicanhEvidenceBundle {
  return {
    kind: "COUNCIL_BICANH_EVIDENCE_BUNDLE",
    checkpoint: "REALITY-PROOF-NEGATIVE",
    resource: "http://127.0.0.1:5173/e2e-reality.html",
    available: true,
    capturedAt: "2026-10-08T00:00:00.000Z",

    content: {
      available: true,
    } as CouncilBicanhEvidenceBundle["content"],

    runtime: {
      available: true,
      capability: "browser-runtime",
      retrievedAt: "2026-10-08T00:00:00.000Z",
      capturedAt: "2026-10-08T00:00:00.000Z",
      source: {
        url: "http://127.0.0.1:5173/e2e-reality.html",
        route: "/e2e-reality.html",
        title: "MysticOS Reality E2E Target",
      },
      document: {
        readyState: "complete",
        hasBody: true,
        bodyChildCount: 1,
      },
      runtime: {
        userAgent: "test",
        online: true,
      },
      rendering: {
        hasRenderableSurface: true,
        reality3D: {
          canvasPresent: false,
          ready: false,
          livingScenePresent: false,
        },
      },
      health: {
        errors: [],
        warnings: [],
      },
    } as CouncilBicanhEvidenceBundle["runtime"],

    fileEvidence: {
      available: true,
      evidence: {
        content: "observable reality evidence",
      },
    } as CouncilBicanhEvidenceBundle["fileEvidence"],

    realityProofVerification: {
      kind: "DURABLE_REALITY_PROOF_VERIFICATION",
      verified: false,
      integrityValid: false,
      proofValid: true,
      targetUrlValid: true,
      fingerprint: "actual-reality-proof",
      expectedFingerprint: "expected-reality-proof",
      verifiedAt: "2026-10-08T00:00:00.000Z",
      reasons: ["REALITY_PROOF_REJECTED"],
    },

    manifest: {
      kind: "COUNCIL_BICANH_EVIDENCE_MANIFEST",
      checkpoint: "REALITY-PROOF-NEGATIVE",
      capturedAt: "2026-10-08T00:00:00.000Z",
      sources: [
        "BICANH_CONTENT",
        "BICANH_RUNTIME",
        "BICANH_FILE_EVIDENCE",
      ],
      capabilities: [
        "GET_CONTENT",
        "GET_RUNTIME",
        "GET_FILE_EVIDENCE",
      ],
      complete: true,
    },
  };
}

function createPassingRealityInspection(): RealityInspectionReport {
  return {
    status: "PASS",
    observations: [
      {
        visible: true,
        mounted: true,
        responsive: true,
        issues: [],
      },
    ],
  } as RealityInspectionReport;
}
