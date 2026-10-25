import type { SpatialAgentContext } from "../SpatialAgentContext";

export function runSpatialAgentContextTest() {
  const context: SpatialAgentContext = {
    id: "context-001",

    agentId: "agent-001",

    currentWorldStateId: "world-state-001",

    relevantEntities: [
      {
        entityId: "object-001",

        type: "object",

        distance: 10,
      },
    ],

    confidence: 0.9,

    createdAt: Date.now(),

    governance: {
      contextReadable: true,

      worldMutationAllowed: false,
    },
  };

  return {
    success:
      context.governance.contextReadable &&
      context.governance.worldMutationAllowed === false,
  };
}
