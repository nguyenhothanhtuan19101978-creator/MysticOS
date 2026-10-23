import type {
  EvidenceResponseEnvelope,
} from "./EvidenceResponseContract.js";


export class EvidenceResponseRouter {

  route<T>(
    requestId: string,
    requester: string,
    payload: T,
  ): EvidenceResponseEnvelope<T> {

    return {
      kind: "EVIDENCE_RESPONSE",

      requestId,

      requester,

      createdAt:
        new Date().toISOString(),

      payload,
    };
  }
}