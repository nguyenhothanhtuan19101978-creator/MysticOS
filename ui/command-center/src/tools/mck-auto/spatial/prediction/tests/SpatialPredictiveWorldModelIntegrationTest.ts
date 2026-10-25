import type { SpatialTemporalState } from "../../reasoning/SpatialTemporalState";

import { SpatialChangeDetectionEngine } from "../../reasoning/SpatialChangeDetectionEngine";

import { SpatialTemporalPatternAnalyzer } from "../../reasoning/SpatialTemporalPatternAnalyzer";

import { SpatialPredictionHypothesisEngine } from "../SpatialPredictionHypothesisEngine";

import { SpatialPredictionProbabilityEngine } from "../SpatialPredictionProbabilityEngine";

import { SpatialPredictiveEvidenceAdapter } from "../SpatialPredictiveEvidenceAdapter";

export function runSpatialPredictiveWorldModelIntegrationTest() {
  const before: SpatialTemporalState = {
    id: "state-before",

    timestamp: 100,

    worldSnapshotId: "world-001",

    entities: [
      {
        id: "agent-001",

        type: "agent",

        position: {
          x: 0,
          y: 0,
        },
      },
    ],

    environment: {
      properties: {},
    },

    confidence: 1,
  };

  const after: SpatialTemporalState = {
    id: "state-after",

    timestamp: 200,

    worldSnapshotId: "world-001",

    entities: [
      {
        id: "agent-001",

        type: "agent",

        position: {
          x: 20,
          y: 10,
        },
      },
    ],

    environment: {
      properties: {},
    },

    confidence: 1,
  };

  // 1. Detect change

  const changeEngine = new SpatialChangeDetectionEngine();

  const change = changeEngine.detect(before, after);

  // 2. Analyze pattern

  const patternEngine = new SpatialTemporalPatternAnalyzer();

  const patterns = patternEngine.analyze([change]);

  // 3. Create prediction hypothesis

  const predictionEngine = new SpatialPredictionHypothesisEngine();

  const hypothesis = predictionEngine.generate(
    after.id,

    patterns,

    Date.now() + 10000,
  );

  // 4. Evaluate probability

  const probabilityEngine = new SpatialPredictionProbabilityEngine();

  const probability = probabilityEngine.evaluate(hypothesis);

  // 5. Create evidence

  const evidenceAdapter = new SpatialPredictiveEvidenceAdapter();

  const evidence = evidenceAdapter.create(
    hypothesis,

    probability,
  );

  return {
    success:
      change.changes.length > 0 &&
      patterns.length > 0 &&
      hypothesis.predictedEntities.length > 0 &&
      probability.probability > 0 &&
      evidence.governance.mutationAllowed === false,

    pipeline: {
      changes: change.changes.length,

      patterns: patterns.length,

      predictions: hypothesis.predictedEntities.length,

      probability: probability.probability,

      evidence: evidence.id,
    },
  };
}
