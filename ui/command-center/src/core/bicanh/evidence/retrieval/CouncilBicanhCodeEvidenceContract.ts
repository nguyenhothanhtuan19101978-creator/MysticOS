export interface CouncilBicanhCodeEvidenceResult {
  readonly path: string;
  readonly name: string;
  readonly matchedTerms: readonly string[];
  readonly content: string;
}

export interface CouncilBicanhCodeEvidence {
  readonly kind: "COUNCIL_BICANH_CODE_EVIDENCE";
  readonly available: boolean;
  readonly question: string;
  readonly root: string;
  readonly capturedAt: string;
  readonly results: readonly CouncilBicanhCodeEvidenceResult[];
}
