import { AdaptiveExperiencePulse } from "./AdaptiveExperiencePulse";

import { RealmAdaptationEngine } from "./RealmAdaptationEngine";

export function RealmAdaptiveIntelligenceLayer() {
  const engine = RealmAdaptationEngine();

  const observation = engine.observe();

  const adaptation = engine.adapt();

  return (
    <section
      data-testid="realm-adaptive-intelligence-layer"

      className="realm-adaptive-intelligence-layer"
    >
      <h2>ðŸŒ Realm Adaptive Intelligence Layer</h2>

      <AdaptiveExperiencePulse />

      <div>
        Realm:
        {observation.realm}
      </div>

      <div>
        Intelligence:
        {observation.intelligence}%
      </div>

      <div>
        Synchronization:
        {adaptation.sync}%
      </div>
    </section>
  );
}
