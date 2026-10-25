import { RealityFusionEngine } from "./RealityFusionEngine";

export function CivilizationRealityCore() {
  const reality = RealityFusionEngine();

  return (
    <section
      data-testid="civilization-reality-core"

      className="civilization-reality-core"
    >
      <h2>ðŸŒŒ MysticOS Civilization Reality Core</h2>

      <div>
        Status:
        {reality.status}
      </div>

      <div>
        Connected Layers:
        {reality.layers}
      </div>

      <div>
        Fusion Energy:
        {reality.energy}%
      </div>
    </section>
  );
}
