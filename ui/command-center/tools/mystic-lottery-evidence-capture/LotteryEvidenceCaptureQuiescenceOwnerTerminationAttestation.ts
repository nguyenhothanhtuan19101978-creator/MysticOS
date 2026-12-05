export interface LotteryEvidenceCaptureQuiescenceOwnerTerminationLeaseIdentity {
  readonly leaseId: string;
  readonly epoch: number;
  readonly operationKind: string;
  readonly participantIds: readonly string[];
  readonly participantManifestDigest: string;
  readonly ownerHost: string;
  readonly ownerPid: number;
  readonly ownerInstanceId: string;
  readonly acquiredAt: string;
}

export interface LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestationPayload {
  readonly schemaVersion: 1;
  readonly authorityId: string;
  readonly decision: "owner_terminated_no_further_writes";
  readonly reconciliation: {
    readonly freezeId: string;
    readonly epoch: number;
  };
  readonly lease: LotteryEvidenceCaptureQuiescenceOwnerTerminationLeaseIdentity;
  readonly evidence: {
    readonly reference: string;
    readonly sha256: string;
    readonly verifiedAt: string;
  };
}

export interface LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestation {
  readonly payload: LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestationPayload;
  readonly signatureBase64: string;
}

/**
 * Deterministic bytes signed by an independently controlled process supervisor.
 * The signature binds the exact recovery freeze, lease identity and evidence digest.
 */
export function serializeLotteryEvidenceCaptureQuiescenceOwnerTerminationPayload(
  payload: LotteryEvidenceCaptureQuiescenceOwnerTerminationAttestationPayload,
): string {
  return JSON.stringify({
    schemaVersion: payload.schemaVersion,
    authorityId: payload.authorityId,
    decision: payload.decision,
    reconciliation: {
      freezeId: payload.reconciliation.freezeId,
      epoch: payload.reconciliation.epoch,
    },
    lease: {
      leaseId: payload.lease.leaseId,
      epoch: payload.lease.epoch,
      operationKind: payload.lease.operationKind,
      participantIds: [...payload.lease.participantIds].sort(),
      participantManifestDigest: payload.lease.participantManifestDigest,
      ownerHost: payload.lease.ownerHost,
      ownerPid: payload.lease.ownerPid,
      ownerInstanceId: payload.lease.ownerInstanceId,
      acquiredAt: payload.lease.acquiredAt,
    },
    evidence: {
      reference: payload.evidence.reference,
      sha256: payload.evidence.sha256,
      verifiedAt: payload.evidence.verifiedAt,
    },
  });
}
