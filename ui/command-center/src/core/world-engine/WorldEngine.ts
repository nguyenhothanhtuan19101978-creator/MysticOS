import type {
  SpatialObject
} from "./SpatialObject";

import type {
  CivilizationZone
} from "./CivilizationZone";

import type {
  WorldEvent
} from "./WorldEvent";

import type {
  WorldSnapshot
} from "./WorldSnapshot";

export class WorldEngine {

  private objects: SpatialObject[] = [];

  private zones: CivilizationZone[] = [];

  private events: WorldEvent[] = [];

  addObject(
    object: SpatialObject
  ) {
    this.objects.push(object);
  }

  addZone(
    zone: CivilizationZone
  ) {
    this.zones.push(zone);
  }

  emitEvent(
    event: WorldEvent
  ) {
    this.events.push(event);
  }

  state() {
    return {
      objects: this.objects.length,
      zones: this.zones.length,
      events: this.events.length,
      timestamp: Date.now()
    };
  }

  snapshot(): WorldSnapshot {
    return {
      objects: this.objects.map(
        object => ({ ...object })
      ),
      zones: this.zones.map(
        zone => ({ ...zone })
      ),
      events: this.events.map(
        event => ({ ...event })
      ),
      timestamp: Date.now()
    };
  }
}
