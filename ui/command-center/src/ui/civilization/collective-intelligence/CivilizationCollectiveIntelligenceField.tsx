import { AwarenessFieldPulse } from "./AwarenessFieldPulse";

import { IntelligenceNodeNetworkStatus } from "./IntelligenceNodeNetwork";

export function CivilizationCollectiveIntelligenceField() {
  const network = IntelligenceNodeNetworkStatus();

  return (
    <section
      data-testid="civilization-collective-intelligence-field"

      className="civilization-collective-intelligence-field"
    >
      <h2>ðŸŒ Civilization Collective Intelligence Field</h2>

      <AwarenessFieldPulse />

      <div>
        Connected Intelligence Nodes:
        {network.nodes}
      </div>

      <div>
        Global Awareness:
        {network.awareness}%
      </div>
    </section>
  );
}
