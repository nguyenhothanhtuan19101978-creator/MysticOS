import {
  verifyEnrollmentReceipt,
  type PendingEnrollmentBinding
} from "./enrollmentReceipt";
import type { LocalDeviceIdentity, EnrollmentTrustGuard } from "../../local/sharedNotesDeviceKeyRepository";
import type { HubTrustStateV1 } from "../../local/sharedNotesHubTrustStateRepository";
import type { VerifiedHubTrustAnchor } from "./hubTrustAnchor";

export interface EnrollmentIdentityStore {
  getEnrollmentReceiptBinding(): Promise<PendingEnrollmentBinding>;
  acceptVerifiedEnrollmentReceipt(
    receipt: Awaited<ReturnType<typeof verifyEnrollmentReceipt>>,
    trustGuard: EnrollmentTrustGuard
  ): Promise<LocalDeviceIdentity>;
}

export interface EnrollmentTrustStore {
  getAnchorForHistoricalReceipt(keyId: string, issuedAt: string): Promise<VerifiedHubTrustAnchor>;
  getState(): Promise<HubTrustStateV1 | null>;
}

function receiptTrustSelector(value: unknown): { hubKeyId: string; issuedAt: string } {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Enrollment approval receipt must be an object.");
  }
  const record = value as Record<string, unknown>;
  if (typeof record.hubKeyId !== "string" || typeof record.issuedAt !== "string") {
    throw new Error("Enrollment receipt does not identify its signing key and issuance time.");
  }
  return { hubKeyId: record.hubKeyId, issuedAt: record.issuedAt };
}

/**
 * Coordinates local enrollment approval without network access.
 *
 * The Hub key is selected from durable, release-pinned trust state using the
 * receipt's signed key ID and issuance time. The exact verifier-produced
 * receipt is then accepted only if the same trust-state version and key
 * eligibility still hold inside the identity repository's IndexedDB write
 * transaction.
 */
export class SharedNotesEnrollmentCoordinator {
  private readonly identityStore: EnrollmentIdentityStore;
  private readonly trustStore: EnrollmentTrustStore;

  constructor(identityStore: EnrollmentIdentityStore, trustStore: EnrollmentTrustStore) {
    this.identityStore = identityStore;
    this.trustStore = trustStore;
  }

  async acceptApprovalReceipt(value: unknown, now: Date = new Date()): Promise<LocalDeviceIdentity> {
    if (!Number.isFinite(now.getTime())) throw new Error("Enrollment verification time is invalid.");

    const selector = receiptTrustSelector(value);
    const binding = await this.identityStore.getEnrollmentReceiptBinding();
    const anchor = await this.trustStore.getAnchorForHistoricalReceipt(
      selector.hubKeyId,
      selector.issuedAt
    );
    if (anchor.keyId !== selector.hubKeyId) {
      throw new Error("Selected Hub trust anchor does not match the receipt key ID.");
    }

    // Read the version after selecting the anchor. The acceptance transaction
    // rechecks both this version and the key's validity window to close races.
    const trustState = await this.trustStore.getState();
    if (!trustState) throw new Error("Hub trust state is not initialized; enrollment is blocked.");

    const verified = await verifyEnrollmentReceipt(
      value, anchor, binding, now, binding.enrollmentState === "approved"
    );
    return this.identityStore.acceptVerifiedEnrollmentReceipt(verified, {
      expectedStateVersion: trustState.stateVersion,
      hubKeyId: anchor.keyId
    });
  }
}
