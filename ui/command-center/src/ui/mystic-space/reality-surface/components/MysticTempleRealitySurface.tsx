import { MysticRealitySurfaceRuntime } from "../runtime/MysticRealitySurfaceRuntime";

export function MysticTempleRealitySurface() {
  const runtime = new MysticRealitySurfaceRuntime();

  const surface = runtime.mount();

  return (
    <section
      data-mystic-reality-surface="true"

      data-surface-id={surface.surfaceId}
    >
      <div>🏛 Mystic Temple Reality Surface</div>

      <div>
        Scene:
        {surface.sceneReady ? "READY" : "WAITING"}
      </div>
    </section>
  );
}
