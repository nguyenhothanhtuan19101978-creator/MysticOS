import type { SpatialTemporalState } from "./SpatialTemporalState";
import type {
  SpatialTemporalChange,
  SpatialChangeEvent
} from "./SpatialTemporalChange";


export class SpatialChangeDetectionEngine {


  detect(
    source: SpatialTemporalState,
    target: SpatialTemporalState
  ): SpatialTemporalChange {


    const changes: SpatialChangeEvent[] = [];


    const sourceMap =
      new Map(
        source.entities.map(
          entity => [entity.id, entity]
        )
      );


    const targetMap =
      new Map(
        target.entities.map(
          entity => [entity.id, entity]
        )
      );


    // Added / Changed
    for (const [id, entity] of targetMap) {

      const previous = sourceMap.get(id);


      if (!previous) {

        changes.push({
          type: "ENTITY_ADDED",
          entityId: id,
          currentValue: entity
        });

        continue;
      }


      if (
        JSON.stringify(previous.position)
        !==
        JSON.stringify(entity.position)
      ) {

        changes.push({
          type: "ENTITY_MOVED",
          entityId: id,
          previousValue: previous.position,
          currentValue: entity.position
        });
      }
    }


    // Removed
    for (const [id, entity] of sourceMap) {

      if (!targetMap.has(id)) {

        changes.push({
          type: "ENTITY_REMOVED",
          entityId: id,
          previousValue: entity
        });
      }
    }


    return {

      id: crypto.randomUUID(),

      sourceStateId: source.id,

      targetStateId: target.id,

      changes,

      confidence:
        changes.length === 0
          ? 1
          : 0.9,

      timestamp: Date.now()
    };
  }
}