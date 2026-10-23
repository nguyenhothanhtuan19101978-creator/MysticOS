export interface DecisionRuntimeIntelligenceState {

  evidenceId: string;

  confidence: number;

  level:
    | "low"
    | "medium"
    | "high";

  status:
    | "observed"
    | "degraded";

}