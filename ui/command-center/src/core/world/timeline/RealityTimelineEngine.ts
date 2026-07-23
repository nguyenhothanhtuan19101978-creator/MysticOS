import type { RealityEvent } from "./RealityEvent";

export class RealityTimelineEngine {
  private events: RealityEvent[] = [];

  record(event: RealityEvent): void {
    this.events.push(event);
  }

  latest(): RealityEvent | undefined {
    return this.events.at(-1);
  }

  all(): RealityEvent[] {
    return [...this.events];
  }
}