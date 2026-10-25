import { RealityCanvasRuntime } from "../runtime/RealityCanvasRuntime";

export function RealityCanvas() {
  const runtime = new RealityCanvasRuntime();

  const state = runtime.create("mystic-world");

  return (
    <div data-reality-canvas="true">
      <div>🏛 Mystic Temple Reality Canvas</div>

      <div>
        World:
        {state.worldId}
      </div>
    </div>
  );
}
