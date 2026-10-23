import type {
  SpatialTemporalPattern
}
from "./SpatialTemporalPattern";


import type {
  SpatialTemporalCausalRelation
}
from "./SpatialTemporalCausalRelation";


export class SpatialTemporalCausalityMapper {


  map(
    patterns: SpatialTemporalPattern[]
  ): SpatialTemporalCausalRelation[] {


    const relations:
      SpatialTemporalCausalRelation[] = [];


    for (const pattern of patterns) {


      relations.push({

        id:
          crypto.randomUUID(),


        type:
          "PATTERN_INFLUENCES_TRANSITION",


        causeId:
          pattern.id,


        effectId:
          pattern.entityId,


        description:
          `Pattern influences spatial transition of entity ${pattern.entityId}`,


        confidence:
          pattern.confidence,


        timestamp:
          Date.now()

      });

    }


    return relations;

  }

}