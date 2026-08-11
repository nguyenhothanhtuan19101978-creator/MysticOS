import {
  WorldEngine
} from "../../world-engine/WorldEngine";

import {
  CivilizationStrategicPlanningWorldStateProjectionAdapter
} from "./CivilizationStrategicPlanningWorldStateProjectionAdapter";

const world =
  new WorldEngine();

world.addZone({
  id: "ZONE-126-2",
  name: "Strategic Planning Zone",
  population: 1000,
  stability: 0.92,
  level: 3
});

world.emitEvent({
  id: "EVENT-126-2-A",
  type: "CIVILIZATION_UPDATE",
  source: "WORLD_ENGINE",
  timestamp: Date.now()
});

const adapter =
  new CivilizationStrategicPlanningWorldStateProjectionAdapter();

const snapshot =
  adapter.project(world);

const success =
  snapshot.zones.length === 1 &&
  snapshot.events.length === 1 &&
  snapshot.zones[0]?.id === "ZONE-126-2" &&
  snapshot.events[0]?.id === "EVENT-126-2-A";

console.log(
  JSON.stringify({
    success,
    zoneCount: snapshot.zones.length,
    eventCount: snapshot.events.length,
    zoneId: snapshot.zones[0]?.id,
    eventId: snapshot.events[0]?.id
  })
);

if (!success) {
  throw new Error(
    "MCK-126.2 World State Projection integration failed."
  );
}
