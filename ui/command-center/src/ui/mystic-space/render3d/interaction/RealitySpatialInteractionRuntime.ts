import type { RealityInteractionEvent } from "../contracts/RealityInteractionEvent";

export class RealitySpatialInteractionRuntime {
  private events: RealityInteractionEvent[] = [];

  dispatch(event: RealityInteractionEvent) {
    this.events.push(event);
  }

  getEvents() {
    return this.events;
  }
}
