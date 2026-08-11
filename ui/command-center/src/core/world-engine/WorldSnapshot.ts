import type { CivilizationZone } from "./CivilizationZone";
import type { SpatialObject } from "./SpatialObject";
import type { WorldEvent } from "./WorldEvent";

export interface WorldSnapshot {
  objects: SpatialObject[];
  zones: CivilizationZone[];
  events: WorldEvent[];
  timestamp: number;
}
