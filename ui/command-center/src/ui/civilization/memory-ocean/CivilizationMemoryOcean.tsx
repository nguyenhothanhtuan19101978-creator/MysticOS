import { ConsciousnessWave } from "./ConsciousnessWave";

import { MemoryCurrentEngine } from "./MemoryCurrentEngine";

export function CivilizationMemoryOcean() {
  const current = MemoryCurrentEngine();

  return (
    <section
      data-testid="civilization-memory-ocean"

      className="civilization-memory-ocean"
    >
      <h2>ðŸŒŠ Civilization Consciousness Memory Ocean</h2>

      <ConsciousnessWave />

      <div>
        Memory Flow:
        {current.flow}
      </div>

      <div>
        Awareness:
        {current.awareness}%
      </div>
    </section>
  );
}
