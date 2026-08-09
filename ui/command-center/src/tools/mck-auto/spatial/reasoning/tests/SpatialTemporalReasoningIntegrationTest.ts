import type {
  SpatialTemporalState
} from "../SpatialTemporalState";


import {
  SpatialChangeDetectionEngine
} from "../SpatialChangeDetectionEngine";


import {
  SpatialTemporalPatternAnalyzer
} from "../SpatialTemporalPatternAnalyzer";


import {
  SpatialTemporalCausalityMapper
} from "../SpatialTemporalCausalityMapper";


import {
  SpatialTemporalReasoningEvidenceAdapter
} from "../SpatialTemporalReasoningEvidenceAdapter";


export function runSpatialTemporalReasoningIntegrationTest(){


  const stateBefore: SpatialTemporalState = {

    id:"state-before",

    timestamp:100,

    worldSnapshotId:"world-001",

    entities:[

      {
        id:"agent-001",

        type:"agent",

        position:{
          x:0,
          y:0
        }
      }

    ],

    environment:{
      properties:{}
    },

    confidence:1
  };



  const stateAfter: SpatialTemporalState = {

    id:"state-after",

    timestamp:200,

    worldSnapshotId:"world-001",

    entities:[

      {
        id:"agent-001",

        type:"agent",

        position:{
          x:20,
          y:10
        }
      }

    ],

    environment:{
      properties:{}
    },

    confidence:1
  };



  // STEP 1
  const changeEngine =
    new SpatialChangeDetectionEngine();


  const changes =
    changeEngine.detect(
      stateBefore,
      stateAfter
    );



  // STEP 2
  const patternAnalyzer =
    new SpatialTemporalPatternAnalyzer();


  const patterns =
    patternAnalyzer.analyze([
      changes
    ]);



  // STEP 3
  const causalityMapper =
    new SpatialTemporalCausalityMapper();


  const relations =
    causalityMapper.map(
      patterns
    );



  // STEP 4
  const evidenceAdapter =
    new SpatialTemporalReasoningEvidenceAdapter();


  const evidence =
    patterns.map(
      pattern =>
        evidenceAdapter.fromPattern(pattern)
    );



  return {

    success:

      changes.changes.length > 0

      &&

      patterns.length > 0

      &&

      relations.length > 0

      &&

      evidence.length > 0,


    pipeline:

    {
      changes:
        changes.changes.length,

      patterns:
        patterns.length,

      relations:
        relations.length,

      evidence:
        evidence.length
    }

  };

}