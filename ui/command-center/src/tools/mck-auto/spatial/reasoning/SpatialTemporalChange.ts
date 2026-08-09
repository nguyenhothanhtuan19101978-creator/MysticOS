export type SpatialChangeType =
  | "ENTITY_ADDED"
  | "ENTITY_REMOVED"
  | "ENTITY_MOVED"
  | "ATTRIBUTE_CHANGED";


export interface SpatialTemporalChange {

  id: string;

  sourceStateId: string;

  targetStateId: string;


  changes: SpatialChangeEvent[];


  confidence: number;

  timestamp: number;
}


export interface SpatialChangeEvent {

  type: SpatialChangeType;

  entityId: string;


  previousValue?: unknown;


  currentValue?: unknown;
}