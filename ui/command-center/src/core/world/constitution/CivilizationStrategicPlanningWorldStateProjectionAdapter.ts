import type {
  WorldEngine
} from "../../world-engine/WorldEngine";

import type {
  WorldSnapshot
} from "../../world-engine/WorldSnapshot";

export class CivilizationStrategicPlanningWorldStateProjectionAdapter {

  project(
    worldEngine: WorldEngine
  ): WorldSnapshot {
    return worldEngine.snapshot();
  }
}
