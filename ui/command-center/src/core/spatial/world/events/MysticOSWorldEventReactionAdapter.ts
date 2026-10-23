import type {
  MysticOSWorldReactionContract
} from "./MysticOSWorldReactionContract";
import type {
  MysticOSWorldEventContract
} from "./MysticOSWorldEventContract";

export class MysticOSWorldEventReactionAdapter {
  react(event: MysticOSWorldEventContract): MysticOSWorldReactionContract {
    return {
      eventId: event.id,
      worldId: event.payload.worldId,
      lightingChange: event.type === "presence-change" ? 0.2 : 0,
      atmosphereChange: event.type === "environment-change" ? 0.3 : 0,
      zoneMutation: event.type
    };
  }
}