import type { SpatialTemporalState } from "../SpatialTemporalState";


export function runSpatialTemporalStateTest() {

  const state: SpatialTemporalState = {
    id: "state-001",

    timestamp: Date.now(),

    worldSnapshotId: "world-001",

    entities: [
      {
        id: "entity-001",
        type: "agent",
        position: {
          x: 10,
          y: 20,
          region: "zone-a"
        }
      }
    ],

    environment: {
      properties: {
        lighting: "normal"
      }
    },

    confidence: 0.95
  };


  return {
    success:
      state.id === "state-001" &&
      state.confidence > 0
  };
}