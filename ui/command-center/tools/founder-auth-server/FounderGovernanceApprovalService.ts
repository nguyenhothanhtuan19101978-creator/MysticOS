import { randomBytes, randomUUID } from "node:crypto";
import type {
  FounderAuthenticatedSession,
  FounderAuthenticationSessionService,
} from "./FounderAuthenticationSessionService.js";
import {
  createFounderGovernanceApprovalSnapshot,
  createFounderGovernanceApprovalSigningPayload,
  FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION,
  FOUNDER_GOVERNANCE_APPROVAL_DIGEST_ALGORITHM,
  FOUNDER_GOVERNANCE_APPROVAL_MAX_LIFETIME_MS,
  FOUNDER_GOVERNANCE_APPROVAL_SCHEMA_VERSION,
  FOUNDER_GOVERNANCE_APPROVAL_SIGNATURE_ALGORITHM,
  type FounderGovernanceApprovalIntent,
  type FounderGovernanceApprovalRecord,
  type FounderGovernanceApprovalSigner,
  type FounderGovernanceApprovalStore,
  type FounderGovernanceApprovalUnsignedRecord,
  hasFounderGovernanceControlCharacters,
  validateFounderGovernancePolicyRevision,
} from "../auth-contracts/FounderGovernanceApproval.js";

const SESSION_TOKEN_PATTERN = /^[a-f0-9]{64}$/u;
const SESSION_ID_PATTERN = /^[a-f0-9]{32}$/u;
const SIGNATURE_BYTES = 64;

export interface FounderGovernanceApprovalServiceOptions {
  readonly sessions: Pick<FounderAuthenticationSessionService, "resolve">;
  readonly store: FounderGovernanceApprovalStore;
  readonly signer: FounderGovernanceApprovalSigner;
  /** Server-owned policy version; never accepted from the approval request. */
  readonly policyRevision: string;
  readonly now?: () => number;
}

/**
 * Issues a short-lived, signed Founder decision for one exact action/resource/change set.
 *
 * This is a server-only service primitive. Its caller must invoke approve() only
 * after an explicit Founder confirmation. No HTTP route or enforcement caller
 * is installed by this tranche. The injected store must be authoritative;
 * an in-memory fallback is deliberately not provided.
 */
export class FounderGovernanceApprovalService {
  private readonly sessions: Pick<
    FounderAuthenticationSessionService,
    "resolve"
  >;
  private readonly store: FounderGovernanceApprovalStore;
  private readonly signer: FounderGovernanceApprovalSigner;
  private readonly policyRevision: string;
  private readonly signingKeyId: string;
  private readonly now: () => number;

  constructor(options: FounderGovernanceApprovalServiceOptions) {
    validateFounderGovernancePolicyRevision(options.policyRevision);
    this.signingKeyId = validateSignerKeyId(options.signer?.keyId);

    this.sessions = options.sessions;
    this.store = options.store;
    this.signer = options.signer;
    this.policyRevision = options.policyRevision;
    this.now = options.now ?? Date.now;
  }

  async approve(
    sessionToken: string,
    intent: FounderGovernanceApprovalIntent,
  ): Promise<FounderGovernanceApprovalRecord | null> {
    if (
      typeof sessionToken !== "string" ||
      !SESSION_TOKEN_PATTERN.test(sessionToken)
    ) {
      return null;
    }

    const session = await this.resolveSession(sessionToken);
    if (!session) return null;

    const approvedAt = this.readClock();
    if (
      approvedAt === null ||
      approvedAt < session.authenticatedAt ||
      approvedAt < session.lastActiveAt
    ) {
      return null;
    }

    let approvalSnapshot: ReturnType<
      typeof createFounderGovernanceApprovalSnapshot
    >;
    try {
      approvalSnapshot = createFounderGovernanceApprovalSnapshot(
        intent,
        this.policyRevision,
      );
    } catch {
      return null;
    }

    const expiresAt = approvedAt + FOUNDER_GOVERNANCE_APPROVAL_MAX_LIFETIME_MS;
    if (!Number.isSafeInteger(expiresAt) || expiresAt <= approvedAt)
      return null;

    const unsignedRecord: FounderGovernanceApprovalUnsignedRecord =
      Object.freeze({
        schemaVersion: FOUNDER_GOVERNANCE_APPROVAL_SCHEMA_VERSION,
        approvalId: randomUUID(),
        founderId: session.founderId,
        founderSessionId: session.sessionId,
        action: approvalSnapshot.action,
        resource: approvalSnapshot.resource,
        requestDigest: approvalSnapshot.requestDigest,
        digestAlgorithm: FOUNDER_GOVERNANCE_APPROVAL_DIGEST_ALGORITHM,
        canonicalizationVersion:
          FOUNDER_GOVERNANCE_APPROVAL_CANONICALIZATION_VERSION,
        policyRevision: this.policyRevision,
        approvedAt,
        expiresAt,
        nonce: randomBytes(32).toString("hex"),
        signatureAlgorithm: FOUNDER_GOVERNANCE_APPROVAL_SIGNATURE_ALGORITHM,
        signingKeyId: this.signingKeyId,
      });

    let signatureBytes: Uint8Array;
    try {
      const signed = await this.signer.sign(
        createFounderGovernanceApprovalSigningPayload(unsignedRecord),
      );
      if (
        Object.prototype.toString.call(signed) !== "[object Uint8Array]" ||
        signed.byteLength !== SIGNATURE_BYTES
      ) {
        return null;
      }
      signatureBytes = Uint8Array.from(signed);
    } catch {
      return null;
    }

    // Signing may be asynchronous. Revalidate the same live session and identity
    // immediately before committing the approval record.
    const currentSession = await this.resolveSession(sessionToken);
    const committedAt = this.readClock();
    if (
      !currentSession ||
      currentSession.founderId !== session.founderId ||
      currentSession.sessionId !== session.sessionId ||
      currentSession.authenticatedAt !== session.authenticatedAt ||
      committedAt === null ||
      committedAt < approvedAt ||
      committedAt < currentSession.lastActiveAt ||
      committedAt >= expiresAt
    ) {
      return null;
    }

    const record: FounderGovernanceApprovalRecord = Object.freeze({
      ...unsignedRecord,
      signature: Buffer.from(signatureBytes).toString("base64url"),
    });

    try {
      if (!(await this.store.create(record))) return null;
    } catch {
      return null;
    }

    return record;
  }

  private async resolveSession(
    token: string,
  ): Promise<FounderAuthenticatedSession | null> {
    try {
      const session = await this.sessions.resolve(token);
      if (
        !session ||
        typeof session.founderId !== "string" ||
        session.founderId.length === 0 ||
        session.founderId.length > 128 ||
        session.founderId.trim() !== session.founderId ||
        typeof session.sessionId !== "string" ||
        !SESSION_ID_PATTERN.test(session.sessionId) ||
        !Number.isSafeInteger(session.authenticatedAt) ||
        session.authenticatedAt < 0 ||
        !Number.isSafeInteger(session.lastActiveAt) ||
        session.lastActiveAt < session.authenticatedAt
      ) {
        return null;
      }
      return session;
    } catch {
      return null;
    }
  }

  private readClock(): number | null {
    try {
      const value = this.now();
      return Number.isSafeInteger(value) && value >= 0 ? value : null;
    } catch {
      return null;
    }
  }
}

function validateSignerKeyId(value: unknown): string {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.length > 128 ||
    value.trim() !== value ||
    hasFounderGovernanceControlCharacters(value)
  ) {
    throw new Error("Invalid Founder governance signing key ID");
  }
  return value;
}
