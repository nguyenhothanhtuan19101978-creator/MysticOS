import type { CivilizationZone } from "../../world-engine/CivilizationZone";
import type { WorldEvent } from "../../world-engine/WorldEvent";
import type { WorldState } from "../../world-engine/WorldState";

export interface CivilizationStrategicPlanningWorldContext {
  civilizationId: string;
  zone: CivilizationZone;
  worldState: WorldState;
  relevantEvents: WorldEvent[];
}
