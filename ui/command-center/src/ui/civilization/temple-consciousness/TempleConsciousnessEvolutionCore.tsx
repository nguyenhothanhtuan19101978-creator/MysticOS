import { ConsciousnessGrowthPulse } from "./ConsciousnessGrowthPulse";

import { TempleEvolutionEngine } from "./TempleEvolutionEngine";

export function TempleConsciousnessEvolutionCore() {
  const evolution = TempleEvolutionEngine();

  const state = evolution.analyze();

  return (
    <section
      data-testid="temple-consciousness-evolution-core"

      className="temple-consciousness-evolution-core"
    >
      <h2>ðŸ› Temple Consciousness Evolution Core</h2>

      <ConsciousnessGrowthPulse />

      <div>
        Memory Cycles:
        {state.cycles}
      </div>

      <div>
        Evolution Level:
        {state.level}
      </div>
    </section>
  );
}
