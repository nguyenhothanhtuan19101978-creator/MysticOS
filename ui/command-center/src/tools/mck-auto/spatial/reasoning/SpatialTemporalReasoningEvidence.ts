export type SpatialTemporalEvidenceType =
  | "STATE_TRANSITION"
  | "CHANGE_PATTERN"
  | "CAUSAL_RELATION";


export interface SpatialTemporalReasoningEvidence {

  id: string;


  type: SpatialTemporalEvidenceType;


  sourceIds: string[];


  entityId?: string;


  summary: string;


  confidence: number;


  createdAt: number;


  governance: SpatialEvidenceGovernance;
}


export interface SpatialEvidenceGovernance {

  verified: boolean;


  reasoningAllowed: boolean;


  mutationAllowed: boolean;
}
