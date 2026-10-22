export interface DecisionEvidenceRecord {
  id: string;
  source: "runtime";
  timestamp: number;
  payload: unknown;
}
