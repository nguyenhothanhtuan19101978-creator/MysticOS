export type SpatialPredictiveEvidenceType =
  | "FUTURE_STATE_PREDICTION"
  | "MOVEMENT_FORECAST"
  | "TRANSITION_FORECAST";


export interface SpatialPredictiveEvidence {

  id: string;


  type: SpatialPredictiveEvidenceType;


  hypothesisId: string;


  probabilityReportId: string;


  sourceEvidenceIds: string[];


  entityIds: string[];


  explanation: string;


  confidence: number;


  createdAt: number;


  governance: SpatialPredictiveGovernance;
}


export interface SpatialPredictiveGovernance {

  predictionVerified: boolean;


  actionAllowed: boolean;


  mutationAllowed: boolean;
}