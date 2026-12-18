import { describe, expect, it } from "vitest";

import { CouncilBicanhRealityAssessmentInvocation } from "../CouncilBicanhRealityAssessmentInvocation";

import type { CouncilBicanhEvidenceBundle } from "../../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import type { RealityInspectionReport } from "../../../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";

import { createTestSecurityContext } from "../../../../security/context/__tests__/createTestSecurityContext";

describe("CouncilBicanhRealityAssessmentInvocation — Reality Proof authority", () => {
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

  it("returns PARTIAL when independent Reality Proof verification rejects", async () => {
    const invocation = new CouncilBicanhRealityAssessmentInvocation({
      async verify() {
        throw new Error("REALITY_PROOF_VERIFIER_UNAVAILABLE");
      },
    });

    const bundle = createObservableBundleWithRejectedRealityProof();
    const result = await invocation.invoke({
      requester: "COUNCIL",
      checkpoint: "REALITY-PROOF-VERIFIER-ERROR",
      resource: bundle.resource,
      evidenceBundle: bundle,
      realityInspection: createPassingRealityInspection(),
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
      sources: ["BICANH_CONTENT", "BICANH_RUNTIME", "BICANH_FILE_EVIDENCE"],
      capabilities: ["GET_CONTENT", "GET_RUNTIME", "GET_FILE_EVIDENCE"],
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
