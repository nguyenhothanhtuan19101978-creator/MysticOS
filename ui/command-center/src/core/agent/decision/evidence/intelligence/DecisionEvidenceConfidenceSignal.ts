export interface DecisionEvidenceConfidenceSignal {

  evidenceId: string;

  confidence: number;

  level:
    | "low"
    | "medium"
    | "high";

}