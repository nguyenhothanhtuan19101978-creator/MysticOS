export interface CouncilEvidenceRequest {

  readonly kind:
    "COUNCIL_EVIDENCE_REQUEST";

  readonly requester:
    string;

  readonly workId:
    string;

  readonly objective:
    string;

  readonly question:
    string;

  readonly checkpoint:
    string;

  readonly resource?:
    string;

}
