export interface EvidenceResponseEnvelope<T> {
  readonly kind: "EVIDENCE_RESPONSE";

  readonly requestId: string;

  readonly requester: string;

  readonly createdAt: string;

  readonly payload: T;
}
