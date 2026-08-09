export interface SpatialPredictionHypothesis {

  id: string;


  sourceStateId: string;


  targetFutureTimestamp: number;


  predictedEntities: SpatialPredictedEntity[];


  evidenceIds: string[];


  confidence: number;


  createdAt: number;
}


export interface SpatialPredictedEntity {

  entityId: string;


  predictedPosition?: {

    x:number;

    y:number;

    z?:number;

  };


  probability:number;
}