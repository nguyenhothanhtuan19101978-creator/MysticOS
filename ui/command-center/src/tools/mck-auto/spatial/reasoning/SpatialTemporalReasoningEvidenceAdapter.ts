import type {
  SpatialTemporalPattern
}
from "./SpatialTemporalPattern";


import type {
  SpatialTemporalCausalRelation
}
from "./SpatialTemporalCausalRelation";


import type {
  SpatialTemporalReasoningEvidence
}
from "./SpatialTemporalReasoningEvidence";


export class SpatialTemporalReasoningEvidenceAdapter {


  fromPattern(
    pattern: SpatialTemporalPattern
  ): SpatialTemporalReasoningEvidence {


    return {

      id:
        crypto.randomUUID(),


      type:
        "CHANGE_PATTERN",


      sourceIds:[
        pattern.id
      ],


      entityId:
        pattern.entityId,


      summary:
        pattern.description,


      confidence:
        pattern.confidence,


      createdAt:
        Date.now(),


      governance:{

        verified:false,

        reasoningAllowed:true,

        mutationAllowed:false

      }

    };

  }



  fromCausalRelation(
    relation: SpatialTemporalCausalRelation
  ): SpatialTemporalReasoningEvidence {


    return {

      id:
        crypto.randomUUID(),


      type:
        "CAUSAL_RELATION",


      sourceIds:[
        relation.causeId,
        relation.effectId
      ],


      summary:
        relation.description,


      confidence:
        relation.confidence,


      createdAt:
        Date.now(),


      governance:{

        verified:false,

        reasoningAllowed:true,

        mutationAllowed:false

      }

    };

  }

}