export interface DecisionEvidenceIntelligence {
  evidenceId: string;
  confidence: number;
  signal: "positive" | "negative" | "neutral";
  summary: string;
}
