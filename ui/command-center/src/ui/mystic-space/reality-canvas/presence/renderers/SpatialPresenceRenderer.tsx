import { SpatialPresenceProjectionRuntime } from "../runtime/SpatialPresenceProjectionRuntime";

export function SpatialPresenceRenderer() {
  const runtime = new SpatialPresenceProjectionRuntime();

  const presence = runtime.project({
    entityId: "mystic-temple",

    identity: "Temple Core",

    energy: 0.85,

    activity: "active",
  });

  return (
    <div
      data-presence-layer="true"

      data-entity-id={presence.entityId}
    >
      ✨{presence.identity}
      <div>
        Aura:
        {presence.auraLevel}
      </div>
    </div>
  );
}
