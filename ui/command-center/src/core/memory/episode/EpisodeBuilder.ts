import type { RealityEvent } from "../../world/timeline/RealityEvent";
import type { Episode } from "./Episode";

export class EpisodeBuilder {
  build(
    title: string,
    events: RealityEvent[]
  ): Episode {
    const startedAt = events.length ? events[0].timestamp : Date.now();
    const endedAt = events.length
      ? events[events.length - 1].timestamp
      : startedAt;

    return {
      id: crypto.randomUUID(),
      title,
      startedAt,
      endedAt,
      events,
    };
  }
}