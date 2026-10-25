import { SpatialChangeDetectionEngine } from "../SpatialChangeDetectionEngine";

import type { SpatialTemporalState } from "../SpatialTemporalState";

export function runSpatialChangeDetectionTest() {
  const engine = new SpatialChangeDetectionEngine();

  const before: SpatialTemporalState = {
    id: "state-before",

    timestamp: 100,

    worldSnapshotId: "world-1",

    entities: [
      {
        id: "agent-01",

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

    worldSnapshotId: "world-1",

    entities: [
      {
        id: "agent-01",

        type: "agent",

        position: {
          x: 10,
          y: 5,
        },
      },
    ],

    environment: {
      properties: {},
    },

    confidence: 1,
  };

  const result = engine.detect(before, after);

  return {
    success:
      result.changes.length === 1 && result.changes[0].type === "ENTITY_MOVED",
  };
}
