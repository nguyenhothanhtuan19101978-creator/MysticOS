export type SpatialPatternType =
  | "MOVEMENT_SEQUENCE"
  | "REPEATED_BEHAVIOR"
  | "SPATIAL_TREND";


export interface SpatialTemporalPattern {

  id: string;

  type: SpatialPatternType;


  entityId: string;


  observations: SpatialPatternObservation[];


  description: string;


  confidence: number;


  detectedAt: number;
}


export interface SpatialPatternObservation {

  timestamp: number;

  location?: string;

  position?: {
    x:number;
    y:number;
    z?:number;
  };
}