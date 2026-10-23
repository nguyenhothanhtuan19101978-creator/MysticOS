import type { CivilizationZone } from "../../world-engine/CivilizationZone";
import type { WorldEvent } from "../../world-engine/WorldEvent";
import type { WorldState } from "../../world-engine/WorldState";
import type { CivilizationStrategicPlanningWorldContext } from "./CivilizationStrategicPlanningWorldContext";

export class CivilizationStrategicPlanningWorldContextProjector {

  project(
    civilizationId: string,
    zone: CivilizationZone,
    worldState: WorldState,
    relevantEvents: WorldEvent[] = []
  ): CivilizationStrategicPlanningWorldContext {
    return {
      civilizationId,
      zone,
      worldState,
      relevantEvents: [...relevantEvents]
    };
  }
}
