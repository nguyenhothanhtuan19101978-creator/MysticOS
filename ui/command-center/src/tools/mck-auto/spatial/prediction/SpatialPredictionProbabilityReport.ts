export interface SpatialPredictionProbabilityReport {

  id: string;


  hypothesisId: string;


  probability: number;


  confidence: number;


  evidenceCount: number;


  evaluationSummary: string;


  evaluatedAt: number;


  governance: SpatialPredictionGovernance;
}


export interface SpatialPredictionGovernance {

  predictionAllowed: boolean;


  autonomousActionAllowed: boolean;
}