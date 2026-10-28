import type {
  SpatialTemporalPattern
}
from "../reasoning/SpatialTemporalPattern";


import type {
  SpatialPredictionHypothesis
}
from "./SpatialPredictionHypothesis";


export class SpatialPredictionHypothesisEngine {


  generate(
    stateId:string,
    patterns: SpatialTemporalPattern[],
    futureTimestamp:number
  ): SpatialPredictionHypothesis {


    const predictedEntities =
      patterns.map(pattern => {


        const latestObservation =
          pattern.observations[
            pattern.observations.length - 1
          ];


        return {

          entityId:
            pattern.entityId,


          predictedPosition:
            latestObservation.position,


          probability:
            pattern.confidence

        };

      });



    return {

      id:
        crypto.randomUUID(),


      sourceStateId:
        stateId,


      targetFutureTimestamp:
        futureTimestamp,


      predictedEntities,


      evidenceIds:
        patterns.map(
          pattern =>
            pattern.id
        ),


      confidence:
        predictedEntities.length > 0
          ? 0.8
          : 0,


      createdAt:
        Date.now()

    };

  }

}