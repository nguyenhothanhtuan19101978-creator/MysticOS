import type { SpatialTemporalState }
from "./SpatialTemporalState";

import type {
  SpatialTemporalChange,
  SpatialChangeEvent
}
from "./SpatialTemporalChange";


export class SpatialChangeDetectionEngine {


  detect(
    source: SpatialTemporalState,
    target: SpatialTemporalState
  ): SpatialTemporalChange {


    const changes: SpatialChangeEvent[] = [];


    const sourceEntities =
      new Map(
        source.entities.map(
          entity => [
            entity.id,
            entity
          ]
        )
      );


    const targetEntities =
      new Map(
        target.entities.map(
          entity => [
            entity.id,
            entity
          ]
        )
      );


    for (const [id, targetEntity] of targetEntities) {

      const sourceEntity =
        sourceEntities.get(id);


      if (!sourceEntity) {

        changes.push({

          type:"ENTITY_ADDED",

          entityId:id,

          currentValue:targetEntity
        });

        continue;
      }


      if (

        JSON.stringify(
          sourceEntity.position
        )

        !==

        JSON.stringify(
          targetEntity.position
        )

      ) {

        changes.push({

          type:"ENTITY_MOVED",

          entityId:id,

          previousValue:
            sourceEntity.position,

          currentValue:
            targetEntity.position
        });
      }
    }


    for (const [id, sourceEntity] of sourceEntities) {

      if (!targetEntities.has(id)) {

        changes.push({

          type:"ENTITY_REMOVED",

          entityId:id,

          previousValue:
            sourceEntity
        });
      }
    }


    return {

      id:
        crypto.randomUUID(),

      sourceStateId:
        source.id,

      targetStateId:
        target.id,


      changes,


      confidence:
        changes.length === 0
          ? 1
          : 0.9,


      timestamp:
        Date.now()
    };
  }
}