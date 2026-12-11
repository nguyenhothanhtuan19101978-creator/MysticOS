import { describe, expect, it } from "vitest";
import {
  assessLotteryEvidenceCaptureAuditArchiveProviderCandidate,
  LOTTERY_EVIDENCE_CAPTURE_AUDIT_ARCHIVE_REQUIRED_CAPABILITIES,
  type LotteryEvidenceCaptureAuditArchiveProviderCandidate,
} from "./LotteryEvidenceCaptureAuditCheckpointArchiveDeployment.js";

function createCandidate(): LotteryEvidenceCaptureAuditArchiveProviderCandidate {
  const capabilities = Object.fromEntries(
    LOTTERY_EVIDENCE_CAPTURE_AUDIT_ARCHIVE_REQUIRED_CAPABILITIES.map(
      (capability) => [capability, true],
    ),
  ) as Record<
    (typeof LOTTERY_EVIDENCE_CAPTURE_AUDIT_ARCHIVE_REQUIRED_CAPABILITIES)[number],
    boolean
  >;
  const evidenceReferences = Object.fromEntries(
    LOTTERY_EVIDENCE_CAPTURE_AUDIT_ARCHIVE_REQUIRED_CAPABILITIES.map(
      (capability) => [capability, `security-review/${capability}`],
    ),
  ) as Record<
    (typeof LOTTERY_EVIDENCE_CAPTURE_AUDIT_ARCHIVE_REQUIRED_CAPABILITIES)[number],
    string
  >;
  return {
    providerId: "candidate-archive-a",
    providerAdministrationDomain: "independent-archive-operations",
    applicationAdministrationDomain: "mysticos-application-operations",
    retentionDays: 3650,
    capabilities,
    evidenceReferences,
  };
}

describe("LotteryEvidenceCaptureAuditCheckpointArchiveDeployment", () => {
  it("admits a fully evidenced candidate only to formal review, never production activation", () => {
    const result = assessLotteryEvidenceCaptureAuditArchiveProviderCandidate({
      candidate: createCandidate(),
      minimumRetentionDays: 365,
    });
    expect(result).toEqual({
      eligibleForFormalReview: true,
      productionActivationAllowed: false,
      blockers: [],
    });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.blockers)).toBe(true);
  });

  it("fails closed when required provider controls or their evidence are absent", () => {
    const candidate = createCandidate();
    const capabilities = {
      ...candidate.capabilities,
      retentionLock: false,
      offHostReplication: false,
    };
    const evidenceReferences = {
      ...candidate.evidenceReferences,
      immutableAuditLogs: " ",
    };
    const result = assessLotteryEvidenceCaptureAuditArchiveProviderCandidate({
      candidate: { ...candidate, capabilities, evidenceReferences },
      minimumRetentionDays: 365,
    });
    expect(result.eligibleForFormalReview).toBe(false);
    expect(result.blockers).toEqual(
      expect.arrayContaining([
        "capability_missing:retentionLock",
        "capability_missing:offHostReplication",
        "evidence_reference_missing:immutableAuditLogs",
      ]),
    );
    expect(result.productionActivationAllowed).toBe(false);
  });

  it("rejects a provider administered in the same domain and retention below policy", () => {
    const candidate = createCandidate();
    const result = assessLotteryEvidenceCaptureAuditArchiveProviderCandidate({
      candidate: {
        ...candidate,
        providerAdministrationDomain: candidate.applicationAdministrationDomain,
        retentionDays: 90,
      },
      minimumRetentionDays: 365,
    });
    expect(result.blockers).toEqual(
      expect.arrayContaining([
        "provider_administration_not_independent",
        "retention_period_below_policy",
      ]),
    );
  });

  it("rejects invalid provider identity, policy and oversized or missing evidence references", () => {
    const candidate = createCandidate();
    const evidenceReferences = {
      ...candidate.evidenceReferences,
      appendOnly: "x".repeat(513),
      tlsInTransit: "",
    };
    const result = assessLotteryEvidenceCaptureAuditArchiveProviderCandidate({
      candidate: { ...candidate, providerId: "../invalid", evidenceReferences },
      minimumRetentionDays: 0,
    });
    expect(result.blockers).toEqual(
      expect.arrayContaining([
        "provider_id_invalid",
        "minimum_retention_policy_invalid",
        "evidence_reference_missing:appendOnly",
        "evidence_reference_missing:tlsInTransit",
      ]),
    );
    expect(result.productionActivationAllowed).toBe(false);
  });
});
