import { SpatialEnvironmentRuntime } from "../runtime/SpatialEnvironmentRuntime";

export function SpatialEnvironmentRenderer() {
  const runtime = new SpatialEnvironmentRuntime();

  const environment = runtime.generate({
    worldId: "mystic-world",

    energy: 0.85,

    mood: "living",
  });

  return (
    <div data-environment-layer="true">
      🌌 Mystic Environment
      <div>
        Atmosphere:
        {environment.atmosphere}
      </div>
      <div>
        Light:
        {environment.lightIntensity}
      </div>
      <div>
        Motion:
        {environment.motionLevel}
      </div>
    </div>
  );
}
