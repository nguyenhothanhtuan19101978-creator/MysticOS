export interface SpatialFutureState {

  id: string;


  basedOnStateId: string;


  predictedTimestamp: number;


  entities: SpatialFutureEntity[];


  confidence: number;


  generatedAt: number;
}


export interface SpatialFutureEntity {

  id: string;


  predictedPosition?: {

    x:number;

    y:number;

    z?:number;

  };


  probability: number;
}