import type {
  SpatialTemporalChange
} from "./SpatialTemporalChange";


import type {
  SpatialTemporalPattern
} from "./SpatialTemporalPattern";


export class SpatialTemporalPatternAnalyzer {


  analyze(
    changes: SpatialTemporalChange[]
  ): SpatialTemporalPattern[] {


    const patterns:
      SpatialTemporalPattern[] = [];


    const movementChanges =
      changes.filter(
        change =>
          change.changes.some(
            event =>
              event.type === "ENTITY_MOVED"
          )
      );


    for (const change of movementChanges) {


      const movementEvent =
        change.changes.find(
          event =>
            event.type === "ENTITY_MOVED"
        );


      if (!movementEvent) {
        continue;
      }


      patterns.push({

        id:
          crypto.randomUUID(),


        type:
          "MOVEMENT_SEQUENCE",


        entityId:
          movementEvent.entityId,


        observations:[

          {
            timestamp:
              change.timestamp,

            position:
              movementEvent.currentValue as
              {
                x:number;
                y:number;
              }
          }

        ],


        description:
          "Detected spatial movement sequence",


        confidence:
          change.confidence,


        detectedAt:
          Date.now()
      });

    }


    return patterns;
  }

}