export type SpatialCausalRelationType =
  | "EVENT_CAUSES_CHANGE"
  | "CHANGE_LEADS_TO_STATE"
  | "PATTERN_INFLUENCES_TRANSITION";


export interface SpatialTemporalCausalRelation {

  id: string;


  type: SpatialCausalRelationType;


  causeId: string;


  effectId: string;


  description: string;


  confidence: number;


  timestamp: number;
}