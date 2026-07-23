import type { RealityEvent } from "./RealityEvent";

export interface RealityTimeline {
  id: string;

  events: RealityEvent[];
}