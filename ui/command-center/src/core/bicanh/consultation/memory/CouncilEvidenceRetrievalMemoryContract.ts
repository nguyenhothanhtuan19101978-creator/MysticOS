export interface CouncilEvidenceRetrievalMemoryEntry {

  readonly kind:
    "COUNCIL_EVIDENCE_RETRIEVAL_MEMORY";


  readonly query:
    string;


  readonly resources:
    readonly string[];


  readonly evidenceCount:
    number;


  readonly capturedAt:
    string;

}


export interface CouncilEvidenceRetrievalMemoryStore {

  remember(
    entry:
      CouncilEvidenceRetrievalMemoryEntry,
  ): void;


  list():
    readonly CouncilEvidenceRetrievalMemoryEntry[];

}