import { describe, expect, it } from "vitest";

import { councilEvidenceAuthorityEvaluator } from "../CouncilEvidenceAuthorityEvaluator";

import type { CouncilBicanhEvidenceBundle } from "../../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

const createBundle = (
  overrides: Partial<CouncilBicanhEvidenceBundle> = {},
): CouncilBicanhEvidenceBundle => {
  return {
    kind: "COUNCIL_BICANH_EVIDENCE_BUNDLE",
    checkpoint: "MCK-BI-CANH-CONSULTATION-018",
    resource: "MCK-BI-CANH-CONSULTATION-018",
    available: true,
    capturedAt: new Date().toISOString(),

    content: {
      available: true,
    } as CouncilBicanhEvidenceBundle["content"],

    runtime: {
      available: true,
    } as CouncilBicanhEvidenceBundle["runtime"],

    fileEvidence: {
      available: true,
    } as CouncilBicanhEvidenceBundle["fileEvidence"],

    realityProofVerification: null,

    manifest: {
      kind: "COUNCIL_BICANH_EVIDENCE_MANIFEST",
      checkpoint: "MCK-BI-CANH-CONSULTATION-018",
      capturedAt: new Date().toISOString(),
      sources: ["BICANH_CONTENT", "BICANH_RUNTIME", "BICANH_FILE_EVIDENCE"],
      capabilities: ["GET_CONTENT", "GET_RUNTIME", "GET_FILE_EVIDENCE"],
      complete: true,
    },

    ...overrides,
  };
};

const createValidRealityProof = (
  overrides: Record<string, unknown> = {},
): NonNullable<CouncilBicanhEvidenceBundle["realityProofVerification"]> => {
  return {
    kind: "DURABLE_REALITY_PROOF_VERIFICATION",
    verified: true,
    integrityValid: true,
    proofValid: true,
    targetUrlValid: true,
    fingerprint: "matching-fingerprint",
    expectedFingerprint: "matching-fingerprint",
    reasons: ["REALITY_PROOF_ATTESTATION_SIGNATURE_VALID"],
    verifiedAt: new Date().toISOString(),
    ...overrides,
  } as NonNullable<CouncilBicanhEvidenceBundle["realityProofVerification"]>;
};

describe("MCK-BI-CANH-CONSULTATION-018 — Council Evidence Authority Evaluator", () => {
  it("rejects missing evidence", () => {
    const result = councilEvidenceAuthorityEvaluator.evaluate(null);

    expect(result.state).toBe("UNAVAILABLE");
    expect(result.authoritative).toBe(false);
    expect(result.complete).toBe(false);
  });

  it("rejects incomplete evidence", () => {
    const result = councilEvidenceAuthorityEvaluator.evaluate(
      createBundle({
        available: false,
      }),
    );

    expect(result.authoritative).toBe(false);
    expect(result.complete).toBe(false);
  });

  it("rejects bundle without file evidence", () => {
    const bundle = createBundle({
      realityProofVerification: createValidRealityProof(),
      fileEvidence: {
        available: false,
      } as CouncilBicanhEvidenceBundle["fileEvidence"],

      manifest: {
        ...createBundle().manifest,
        complete: false,
      },
    });

    const result = councilEvidenceAuthorityEvaluator.evaluate(bundle);

    expect(result.state).toBe("INCOMPLETE");
    expect(result.authoritative).toBe(false);
    expect(result.complete).toBe(false);
    expect(result.reasons).toContain("BICANH_FILE_EVIDENCE_UNAVAILABLE");
  });

  it("rejects complete evidence when Reality Proof is missing", () => {
    const result = councilEvidenceAuthorityEvaluator.evaluate(
      createBundle({
        realityProofVerification: null,
      }),
    );

    expect(result.state).toBe("INCOMPLETE");
    expect(result.authoritative).toBe(false);
    expect(result.complete).toBe(false);
    expect(result.available).toBe(true);
    expect(result.reasons).toContain("BICANH_REALITY_PROOF_REJECTED");
  });

  it("rejects evidence when Reality Proof verification is rejected", () => {
    const result = councilEvidenceAuthorityEvaluator.evaluate(
      createBundle({
        realityProofVerification: {
          kind: "DURABLE_REALITY_PROOF_VERIFICATION",
          verified: false,
          integrityValid: false,
          proofValid: false,
          targetUrlValid: true,
          fingerprint: "actual-fingerprint",
          expectedFingerprint: "expected-fingerprint",
          reasons: [
            "INTEGRITY_INVALID",
            "PROOF_INVALID",
            "REALITY_PROOF_REJECTED",
          ],
          verifiedAt: new Date().toISOString(),
        } as NonNullable<
          CouncilBicanhEvidenceBundle["realityProofVerification"]
        >,
      }),
    );

    expect(result.state).toBe("INCOMPLETE");
    expect(result.authoritative).toBe(false);
    expect(result.complete).toBe(false);
    expect(result.available).toBe(true);
    expect(result.reasons).toContain("BICANH_REALITY_PROOF_REJECTED");
  });

  it("rejects evidence when Reality Proof target URL is invalid", () => {
    const result = councilEvidenceAuthorityEvaluator.evaluate(
      createBundle({
        realityProofVerification: createValidRealityProof({
          verified: false,
          targetUrlValid: false,
          reasons: ["TARGET_URL_INVALID"],
        }),
      }),
    );

    expect(result.state).toBe("INCOMPLETE");
    expect(result.authoritative).toBe(false);
    expect(result.complete).toBe(false);
    expect(result.reasons).toContain("BICANH_REALITY_PROOF_REJECTED");
  });

  it.each([
    {
      name: "verification flag is false",
      overrides: {
        verified: false,
      },
    },
    {
      name: "target URL is invalid",
      overrides: {
        targetUrlValid: false,
      },
    },
    {
      name: "integrity is invalid",
      overrides: {
        integrityValid: false,
      },
    },
    {
      name: "proof is invalid",
      overrides: {
        proofValid: false,
      },
    },
    {
      name: "fingerprints do not match",
      overrides: {
        fingerprint: "actual-fingerprint",
        expectedFingerprint: "different-fingerprint",
      },
    },
    {
      name: "actual fingerprint is empty",
      overrides: {
        fingerprint: "   ",
      },
    },
    {
      name: "expected fingerprint is empty",
      overrides: {
        expectedFingerprint: "   ",
      },
    },
  ])("rejects Reality Proof when $name", ({ overrides }) => {
    const result = councilEvidenceAuthorityEvaluator.evaluate(
      createBundle({
        realityProofVerification: createValidRealityProof(overrides),
      }),
    );

    expect(result.state).toBe("INCOMPLETE");
    expect(result.authoritative).toBe(false);
    expect(result.complete).toBe(false);
    expect(result.available).toBe(true);
    expect(result.reasons).toContain("BICANH_REALITY_PROOF_REJECTED");
  });

  it("rejects Reality Proof without a valid attestation signature marker", () => {
    const result = councilEvidenceAuthorityEvaluator.evaluate(
      createBundle({
        realityProofVerification: createValidRealityProof({
          reasons: [],
        }),
      }),
    );

    expect(result.state).toBe("INCOMPLETE");
    expect(result.authoritative).toBe(false);
    expect(result.complete).toBe(false);
    expect(result.reasons).toContain("BICANH_REALITY_PROOF_REJECTED");
  });
  it("accepts complete evidence with valid Reality Proof", () => {
    const result = councilEvidenceAuthorityEvaluator.evaluate(
      createBundle({
        realityProofVerification: createValidRealityProof(),
      }),
    );

    expect(result.state).toBe("AUTHORITATIVE");
    expect(result.authoritative).toBe(true);
    expect(result.complete).toBe(true);
    expect(result.available).toBe(true);
    expect(result.reasons).toEqual(["BICANH_EVIDENCE_AUTHORITATIVE"]);
  });
});
