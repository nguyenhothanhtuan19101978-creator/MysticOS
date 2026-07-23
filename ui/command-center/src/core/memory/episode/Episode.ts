import type { RealityEvent } from "../../world/timeline/RealityEvent";

export interface Episode {
  id: string;

  title: string;

  startedAt: number;

  endedAt: number;

  events: RealityEvent[];

  summary?: string;
}