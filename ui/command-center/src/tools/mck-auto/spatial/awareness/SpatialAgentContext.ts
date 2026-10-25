import type {
  SpatialFutureState
}
from "../prediction/SpatialFutureState";


export interface SpatialAgentContext {

  id: string;


  agentId: string;


  currentWorldStateId: string;


  relevantEntities: SpatialContextEntity[];


  futureAwareness?: SpatialFutureState;


  confidence: number;


  createdAt: number;


  governance: SpatialAwarenessGovernance;
}


export interface SpatialAwarenessGovernance {

  contextReadable: boolean;


  worldMutationAllowed: boolean;
}


export interface SpatialContextEntity {

  entityId: string;


  type: string;


  distance?: number;


  relation?: string;
}