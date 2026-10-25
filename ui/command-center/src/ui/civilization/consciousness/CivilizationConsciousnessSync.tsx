import { initialConsciousnessState } from "./ConsciousnessState";

import { FounderIntentSignal } from "./IntentSignal";

export function CivilizationConsciousnessSync() {
  return (
    <section
      data-testid="civilization-consciousness-sync"

      className="civilization-consciousness-sync"
    >
      <h2>ðŸŒŒ Civilization Consciousness Sync</h2>

      <div>
        State:
        {initialConsciousnessState.syncState}
      </div>

      <div>
        Intent:
        {FounderIntentSignal.intent}
      </div>

      <div>
        Pulse:
        {initialConsciousnessState.globalPulse}%
      </div>
    </section>
  );
}
