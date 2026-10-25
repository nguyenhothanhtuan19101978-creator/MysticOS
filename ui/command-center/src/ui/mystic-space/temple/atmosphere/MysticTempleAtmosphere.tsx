import { TempleDynamicLight } from "./components/TempleDynamicLight";

import { TemplePresenceAura } from "./components/TemplePresenceAura";

export function MysticTempleAtmosphere() {
  return (
    <div data-mystic-temple-atmosphere="true">
      <TempleDynamicLight />

      <TemplePresenceAura />
    </div>
  );
}
