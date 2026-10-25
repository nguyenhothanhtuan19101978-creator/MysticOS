import { RealityMemoryCommandRuntime } from "../runtime/RealityMemoryCommandRuntime";

export function RealityMemoryCommandCenterSurface() {
  const runtime = new RealityMemoryCommandRuntime();

  const state = runtime.project();

  return (
    <section
      data-reality-memory-command="true"

      data-memory-continuity={state.memoryContinuity}

      data-sync={state.synchronizationStatus}
    >
      <h3>Reality Memory Command Center</h3>

      <div>
        Memory Continuity:
        {state.memoryContinuity}
      </div>

      <div>
        Historical Depth:
        {state.historicalDepth}
      </div>

      <div>
        Experience Density:
        {state.experienceDensity}
      </div>
    </section>
  );
}
