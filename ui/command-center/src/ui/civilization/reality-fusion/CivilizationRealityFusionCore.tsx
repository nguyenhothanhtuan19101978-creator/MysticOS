import { FusionConsciousnessPulse } from "./FusionConsciousnessPulse";

import { RealityFusionEngine } from "./RealityFusionEngine";

export function CivilizationRealityFusionCore() {
  const fusion = RealityFusionEngine();

  const state = fusion.synchronize();

  return (
    <section
      data-testid="civilization-reality-fusion-core"

      className="civilization-reality-fusion-core"
    >
      <h2>ðŸŒ€ Civilization Reality Fusion Core</h2>

      <FusionConsciousnessPulse />

      <div>
        Reality Layers:
        {state.layers}
      </div>

      <div>
        Consciousness Sync:
        {state.sync}%
      </div>
    </section>
  );
}
