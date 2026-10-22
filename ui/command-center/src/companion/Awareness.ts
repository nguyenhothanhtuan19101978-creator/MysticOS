import { MysticEventBus } from "../events/EventBus";

import type { MysticEvent } from "../events/EventTypes";

export function ActivateAwareness() {
  MysticEventBus.subscribe((event: MysticEvent) => {
    console.log(
      "🧠 Người Thần Bí nhận biết:",

      event.message,
    );
  });
}
