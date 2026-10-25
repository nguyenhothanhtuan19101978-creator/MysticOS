import { MysticTempleIntelligencePresenceRuntime } from "../runtime/MysticTempleIntelligencePresenceRuntime";

interface Props {
  intelligence?: number;

  awareness?: number;

  connection?: number;
}

export function MysticTempleIntelligencePresenceProjection({
  intelligence = 0.9,

  awareness = 0.9,

  connection = 0.9,
}: Props) {
  const presence = new MysticTempleIntelligencePresenceRuntime().bind(
    intelligence,

    awareness,

    connection,
  );

  return (
    <div
      data-temple-intelligence-presence="true"

      data-presence-state={presence.presenceState}

      data-awareness-level={presence.awarenessLevel}
    ></div>
  );
}
