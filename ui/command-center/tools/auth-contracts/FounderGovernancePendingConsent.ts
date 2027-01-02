import type { FounderGovernanceApprovalIntent } from "./FounderGovernanceApproval.js";
import type { FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION } from "./FounderGovernanceApproval.js";

export const FOUNDER_GOVERNANCE_PENDING_CONSENT_SCHEMA_VERSION = 1 as const;
export const FOUNDER_GOVERNANCE_PENDING_CONSENT_MAX_LIFETIME_MS = 60_000;

/** Immutable server-owned intent awaiting an explicit Founder confirmation. */
export interface FounderGovernancePendingConsentRecord {
  readonly schemaVersion: typeof FOUNDER_GOVERNANCE_PENDING_CONSENT_SCHEMA_VERSION;
  readonly consentId: string;
  readonly founderId: string;
  readonly founderSessionId: string;
  readonly intent: FounderGovernanceApprovalIntent;
  readonly requestDigest: string;
  readonly canonicalizationVersion: typeof FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION;
  readonly policyRevision: string;
  readonly createdAt: number;
  readonly expiresAt: number;
}

/** The raw challenge is accepted only at creation and is never returned by reads. */
export interface FounderGovernancePendingConsentCreate {
  readonly consentId: string;
  readonly challenge: string;
  readonly founderId: string;
  readonly founderSessionId: string;
  readonly intent: FounderGovernanceApprovalIntent;
  readonly policyRevision: string;
  readonly createdAt: number;
  readonly expiresAt: number;
}

/**
 * Durable one-time consent challenge store. Callers must obtain Founder identity
 * and session IDs from the live server-side session, never from request fields.
 */
export interface FounderGovernancePendingConsentStore {
  create(input: FounderGovernancePendingConsentCreate): boolean;
  getPending(
    consentId: string,
    founderId: string,
    founderSessionId: string,
    now: number,
  ): FounderGovernancePendingConsentRecord | null;
  consumeOnce(
    consentId: string,
    challenge: string,
    founderId: string,
    founderSessionId: string,
    now: number,
  ): FounderGovernancePendingConsentRecord | null;
  close(): void;
}
