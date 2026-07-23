import type { RealityEvent } from "../../world/timeline/RealityEvent";
import type { ExperienceSession } from "./ExperienceSession";

export class ExperienceRecorder {
  private session: ExperienceSession = {
    id: Date.now().toString(),
    startedAt: Date.now(),
    events: [],
    active: true,
  };

  record(event: RealityEvent): void {
    this.session.events.push(event.id);
  }

  current(): ExperienceSession {
    return this.session;
  }

  finish(): ExperienceSession {
    this.session.active = false;
    return this.session;
  }
}