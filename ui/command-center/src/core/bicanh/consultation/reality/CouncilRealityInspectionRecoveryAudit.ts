import { createHash } from "node:crypto";

export const COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY =
  "REALITY_OPERATION_RECOVERY_REVIEW" as const;

export type CouncilRealityRecoveryDecision =
  | "CONFIRM_OUTCOME_UNKNOWN"
  | "CONFIRM_COMMITTED_RESULT"
  | "CLOSE_INVESTIGATION_NO_EFFECT";

export interface CouncilRealityRecoveryOperator {
  /** Resolved from a trusted server-side session, never from request JSON. */
  readonly operatorId: string;
  /** Opaque session credential; passed only to the trusted authorizer and never persisted. */
  readonly sessionCredential: string;
}

export interface CouncilRealityRecoveryAuditEvent {
  readonly schemaVersion: 1;
  readonly eventId: string;
  readonly operationIdHash: string;
  readonly operatorId: string;
  readonly capability: typeof COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY;
  readonly decision: CouncilRealityRecoveryDecision;
  readonly reason: string;
  readonly recordedAt: string;
  readonly previousEventHash: string | null;
  readonly eventHash: string;
}

/** Implementations must serialize writers and verify the full chain on every append. */
export interface CouncilRealityRecoveryAuditStore {
  getLatestEventHash(): Promise<string | null>;
  append(event: CouncilRealityRecoveryAuditEvent): Promise<void>;
}

export interface CouncilRealityRecoveryAuthorizer {
  hasCapability(
    operator: CouncilRealityRecoveryOperator,
    capability: typeof COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY,
  ): Promise<boolean>;
}

/**
 * Authenticated review record only. This service never changes operation
 * reservations and never grants permission to reset or recapture.
 *
 * The authorizer must derive operator identity from an authenticated,
 * server-validated session; callers must not accept operatorId from an
 * untrusted request body.
 */
export class CouncilRealityInspectionRecoveryAudit {
  private readonly authorizer: CouncilRealityRecoveryAuthorizer;
  private readonly store: CouncilRealityRecoveryAuditStore;
  private readonly now: () => Date;
  private readonly createEventId: () => string;

  constructor(
    authorizer: CouncilRealityRecoveryAuthorizer,
    store: CouncilRealityRecoveryAuditStore,
    now: () => Date = () => new Date(),
    createEventId: () => string = () => crypto.randomUUID(),
  ) {
    this.authorizer = authorizer;
    this.store = store;
    this.now = now;
    this.createEventId = createEventId;
  }

  async recordDecision(input: {
    readonly operator: CouncilRealityRecoveryOperator;
    readonly operationId: string;
    readonly decision: CouncilRealityRecoveryDecision;
    readonly reason: string;
  }): Promise<CouncilRealityRecoveryAuditEvent> {
    if (!/^[a-f0-9]{64}$/.test(input.operationId)) {
      throw new Error("Recovery audit operation identity must be a SHA-256 hex digest.");
    }
    if (!/^[a-zA-Z0-9._:-]{1,128}$/.test(input.operator.operatorId)) {
      throw new Error("Recovery audit operator identity is invalid.");
    }
    if (typeof input.operator.sessionCredential !== "string" ||
        input.operator.sessionCredential.length < 32 ||
        input.operator.sessionCredential.length > 512 ||
        /\s/.test(input.operator.sessionCredential)) {
      throw new Error("Recovery audit session credential is invalid.");
    }
    if (
      input.decision !== "CONFIRM_OUTCOME_UNKNOWN" &&
      input.decision !== "CONFIRM_COMMITTED_RESULT" &&
      input.decision !== "CLOSE_INVESTIGATION_NO_EFFECT"
    ) {
      throw new Error("Recovery audit decision is invalid.");
    }
    const reason = input.reason.trim();
    if (reason.length < 8 || reason.length > 1000) {
      throw new Error("Recovery audit reason must contain 8 to 1000 characters.");
    }
    const authorized = await this.authorizer.hasCapability(
      input.operator,
      COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY,
    );
    if (!authorized) {
      throw new Error("Operator is not authorized to review Reality Inspection recovery.");
    }

    const previousEventHash = await this.store.getLatestEventHash();
    const payload = {
      schemaVersion: 1 as const,
      eventId: this.createEventId(),
      operationIdHash: createHash("sha256").update(input.operationId, "utf8").digest("hex"),
      operatorId: input.operator.operatorId,
      capability: COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY,
      decision: input.decision,
      reason,
      recordedAt: this.now().toISOString(),
      previousEventHash,
    };
    const eventHash = createHash("sha256")
      .update(JSON.stringify(payload), "utf8")
      .digest("hex");
    const event: CouncilRealityRecoveryAuditEvent = Object.freeze({
      ...payload,
      eventHash,
    });

    await this.store.append(event);
    return event;
  }
}
