import { EvolutionPulse } from "./EvolutionPulse";

import { RealmAdaptationEngine } from "./RealmAdaptationEngine";

export function CivilizationEvolutionEngine() {
  const adaptation = RealmAdaptationEngine();

  return (
    <section
      data-testid="civilization-evolution-engine"

      className="civilization-evolution-engine"
    >
      <h2>ðŸš€ Civilization Adaptive Evolution Engine</h2>

      <EvolutionPulse />

      <div>
        Adaptation:
        {adaptation.currentStage}
      </div>
    </section>
  );
}
