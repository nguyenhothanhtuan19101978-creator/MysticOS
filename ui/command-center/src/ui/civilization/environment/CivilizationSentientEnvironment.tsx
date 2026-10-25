import { SpatialReactionPulse } from "./SpatialReactionPulse";

import { AmbientIntelligenceEngine } from "./AmbientIntelligenceEngine";

export function CivilizationSentientEnvironment() {
  const intelligence = AmbientIntelligenceEngine();

  const signal = intelligence.sense();

  return (
    <section
      data-testid="civilization-sentient-environment"

      className="civilization-sentient-environment"
    >
      <h2>ðŸ› Civilization Sentient Environment</h2>

      <SpatialReactionPulse />

      <div>
        Intelligence Input:
        {signal.input}
      </div>

      <div>
        Spatial Sensitivity:
        {signal.sensitivity}%
      </div>
    </section>
  );
}
