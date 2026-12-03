export const LOTTERY_EVIDENCE_CAPTURE_AUDIT_ARCHIVE_REQUIRED_CAPABILITIES = [
  "appendOnly",
  "retentionLock",
  "offHostReplication",
  "independentIam",
  "immutableAuditLogs",
  "export",
  "restoreDrill",
  "encryptionAtRest",
  "tlsInTransit",
  "outOfBandTrustedKeys",
  "signingKeyOutsideApplicationHost",
] as const;

export type LotteryEvidenceCaptureAuditArchiveCapability =
  typeof LOTTERY_EVIDENCE_CAPTURE_AUDIT_ARCHIVE_REQUIRED_CAPABILITIES[number];

export interface LotteryEvidenceCaptureAuditArchiveProviderCandidate {
  readonly providerId: string;
  readonly providerAdministrationDomain: string;
  readonly applicationAdministrationDomain: string;
  readonly retentionDays: number;
  readonly capabilities: Readonly<Record<LotteryEvidenceCaptureAuditArchiveCapability, boolean>>;
  readonly evidenceReferences: Readonly<Record<LotteryEvidenceCaptureAuditArchiveCapability, string>>;
}

export interface LotteryEvidenceCaptureAuditArchiveProviderAssessment {
  /** Technical screening only; this is not procurement, security or production approval. */
  readonly eligibleForFormalReview: boolean;
  /** Deliberately false until provider-specific review, deployment evidence and separate approval exist. */
  readonly productionActivationAllowed: false;
  readonly blockers: readonly string[];
}

const PROVIDER_ID_PATTERN = /^[a-z0-9][a-z0-9._-]{1,63}$/;
const DOMAIN_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._:-]{1,127}$/;

export function assessLotteryEvidenceCaptureAuditArchiveProviderCandidate(input: {
  readonly candidate: LotteryEvidenceCaptureAuditArchiveProviderCandidate;
  readonly minimumRetentionDays: number;
}): LotteryEvidenceCaptureAuditArchiveProviderAssessment {
  const { candidate, minimumRetentionDays } = input;
  const blockers: string[] = [];

  if (!PROVIDER_ID_PATTERN.test(candidate.providerId)) blockers.push("provider_id_invalid");
  if (!DOMAIN_PATTERN.test(candidate.providerAdministrationDomain) ||
      !DOMAIN_PATTERN.test(candidate.applicationAdministrationDomain)) {
    blockers.push("administration_domain_invalid");
  } else if (candidate.providerAdministrationDomain.toLowerCase() ===
      candidate.applicationAdministrationDomain.toLowerCase()) {
    blockers.push("provider_administration_not_independent");
  }

  if (!Number.isSafeInteger(minimumRetentionDays) || minimumRetentionDays < 1) {
    blockers.push("minimum_retention_policy_invalid");
  } else if (!Number.isSafeInteger(candidate.retentionDays) ||
      candidate.retentionDays < minimumRetentionDays) {
    blockers.push("retention_period_below_policy");
  }

  for (const capability of LOTTERY_EVIDENCE_CAPTURE_AUDIT_ARCHIVE_REQUIRED_CAPABILITIES) {
    if (candidate.capabilities[capability] !== true) {
      blockers.push(`capability_missing:${capability}`);
    }
    const evidenceReference = candidate.evidenceReferences[capability];
    if (typeof evidenceReference !== "string" ||
        evidenceReference.trim().length === 0 ||
        evidenceReference.length > 512) {
      blockers.push(`evidence_reference_missing:${capability}`);
    }
  }

  return Object.freeze({
    eligibleForFormalReview: blockers.length === 0,
    productionActivationAllowed: false,
    blockers: Object.freeze(blockers),
  });
}
