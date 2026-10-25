import { ArrivalConsciousnessPulse } from "./ArrivalConsciousnessPulse";

import { RealmRecognitionEngine } from "./RealmRecognitionEngine";

export function RealmArrivalConsciousnessLayer() {
  const engine = RealmRecognitionEngine();

  const recognition = engine.recognize();

  const sync = engine.sync();

  return (
    <section
      data-testid="realm-arrival-consciousness-layer"

      className="realm-arrival-consciousness-layer"
    >
      <h2>ðŸŒŒ Realm Arrival Consciousness Layer</h2>

      <ArrivalConsciousnessPulse />

      <div>
        Realm:
        {recognition.realm}
      </div>

      <div>
        Recognition Level:
        {recognition.level}%
      </div>

      <div>
        Environment Sync:
        {sync.environment}%
      </div>
    </section>
  );
}
