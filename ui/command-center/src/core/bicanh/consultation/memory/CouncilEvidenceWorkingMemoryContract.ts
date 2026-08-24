export type CouncilEvidenceMemoryAssessment =
  | "OBSERVED"
  | "PARTIAL"
  | "UNAVAILABLE";


export interface CouncilEvidenceMemoryReference {
  readonly evidenceId: string;

  readonly checkpoint: string;

  readonly source:
    | "BICANH";

  readonly kind:
    | "CONTENT"
    | "RUNTIME"
    | "BUNDLE"
    | "MANIFEST";

  readonly capturedAt: string;
}


export interface CouncilEvidenceWorkingMemoryEntry {

  readonly kind:
    "COUNCIL_EVIDENCE_WORKING_MEMORY_ENTRY";


  readonly id: string;


  /**
   * Checkpoint mà Hội đồng quan sát
   */
  readonly checkpoint: string;


  /**
   * Kết luận từ Evidence Consumer
   */
  readonly assessment:
    CouncilEvidenceMemoryAssessment;


  /**
   * Nhận định của Hội đồng
   */
  readonly finding: string;


  /**
   * Khuyến nghị
   */
  readonly recommendation: string;


  /**
   * Evidence đã dùng để đưa ra nhận định
   */
  readonly references:
    readonly CouncilEvidenceMemoryReference[];


  /**
   * Thời điểm Hội đồng ghi nhận
   */
  readonly createdAt: string;
}


export interface CouncilEvidenceWorkingMemoryQuery {

  readonly checkpoint?: string;

  readonly assessment?:
    CouncilEvidenceMemoryAssessment;

}


export interface CouncilEvidenceWorkingMemory {

  remember(
    entry:
      CouncilEvidenceWorkingMemoryEntry,
  ): void;


  recall(
    query:
      CouncilEvidenceWorkingMemoryQuery,
  ):
    readonly CouncilEvidenceWorkingMemoryEntry[];

}