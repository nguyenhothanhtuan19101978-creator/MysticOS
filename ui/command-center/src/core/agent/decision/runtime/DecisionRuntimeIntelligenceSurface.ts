export interface DecisionRuntimeIntelligenceSurface {

  evidenceId: string;

  confidence: number;

  level:
    | "low"
    | "medium"
    | "high";

  status:
    | "observed"
    | "degraded";

  visible: boolean;

}