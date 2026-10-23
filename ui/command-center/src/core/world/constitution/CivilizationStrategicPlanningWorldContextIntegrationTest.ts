import {
  CivilizationStrategicPlanningWorldContextProjector
} from "./CivilizationStrategicPlanningWorldContextProjector";

import {
  CivilizationStrategicPlanningRuntimeAdapter
} from "./CivilizationStrategicPlanningRuntimeAdapter";

import type {
  CivilizationZone
} from "../../world-engine/CivilizationZone";

import type {
  WorldEvent
} from "../../world-engine/WorldEvent";

import type {
  WorldState
} from "../../world-engine/WorldState";

const projector =
  new CivilizationStrategicPlanningWorldContextProjector();

const adapter =
  new CivilizationStrategicPlanningRuntimeAdapter();

const zone: CivilizationZone = {
  id: "ZONE-126",
  name: "Strategic Civilization Zone",
  population: 1000000,
  stability: 0.92,
  level: 5
};

const worldState: WorldState = {
  id: "WORLD-126",
  name: "Civilization Strategic World",
  zones: 1,
  objects: 12,
  agents: 8,
  timestamp: Date.now()
};

const relevantEvents: WorldEvent[] = [
  {
    id: "EVENT-126-A",
    type: "STRATEGIC_SIGNAL",
    source: "WORLD_ENGINE",
    timestamp: Date.now()
  },
  {
    id: "EVENT-126-B",
    type: "CIVILIZATION_UPDATE",
    source: "WORLD_ENGINE",
    timestamp: Date.now()
  }
];

const context =
  projector.project(
    "CIV-001",
    zone,
    worldState,
    relevantEvents
  );

const result =
  adapter.evaluateWorldContext(
    context,
    "OBJ-126.1",
    "World Context Strategic Integration",
    "Verify world context projection into strategic planning.",
    "MCK-126.1 runtime integration verification."
  );

const success =
  context.civilizationId === "CIV-001" &&
  context.zone.id === "ZONE-126" &&
  context.worldState.id === "WORLD-126" &&
  context.relevantEvents.length === 2 &&
  result.plan.context.civilizationId === "CIV-001" &&
  result.plan.evidenceIds.length === 2 &&
  result.plan.evidenceIds[0] === "EVENT-126-A" &&
  result.plan.evidenceIds[1] === "EVENT-126-B" &&
  result.governance.decision === "ALLOW";

console.log(
  JSON.stringify({
    success,
    governanceDecision: result.governance.decision,
    civilizationId: result.plan.context.civilizationId,
    zoneId: context.zone.id,
    worldStateId: context.worldState.id,
    eventCount: context.relevantEvents.length,
    evidenceCount: result.plan.evidenceIds.length,
    evidenceIds: result.plan.evidenceIds
  })
);
