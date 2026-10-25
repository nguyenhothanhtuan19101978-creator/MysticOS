import { SpatialEntityRenderingRuntime } from "../runtime/SpatialEntityRenderingRuntime";

export function SpatialEntityRenderer() {
  const runtime = new SpatialEntityRenderingRuntime();

  const entity = runtime.render({
    id: "mystic-temple",

    name: "Mystic Temple",

    type: "temple",
  });

  return (
    <div
      data-spatial-entity="true"

      data-entity-id={entity.entityId}
    >
      🏛
      {entity.entityType}
    </div>
  );
}
