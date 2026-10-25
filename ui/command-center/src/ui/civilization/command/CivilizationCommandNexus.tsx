import { CommandNexusPulse } from "./CommandNexusPulse";

import { initialCommandNexusState } from "./CommandNexusState";

import { CommandRealmAnchor } from "./CommandRealmAnchor";

export function CivilizationCommandNexus() {
  return (
    <section
      data-testid="civilization-command-nexus"

      className="civilization-command-nexus"
    >
      <CommandNexusPulse state={initialCommandNexusState} />

      <div className="nexus-realms">
        <CommandRealmAnchor name="🧠 Intelligence Realm" />

        <CommandRealmAnchor name="⚙ Runtime Realm" />

        <CommandRealmAnchor name="🌊 Memory Realm" />

        <CommandRealmAnchor name="🚀 Evolution Realm" />
      </div>

      <div className="founder-seal">
        🏛
        <br />
        NGUYỄN HỒ THANH TUẤN
        <br />
        Founder Genesis Command
      </div>
    </section>
  );
}
