import { IntelligencePulse } from "./IntelligencePulse";

import { AutonomousCoreState } from "./AutonomousIntelligenceState";

export function CivilizationAutonomousCore() {
  return (
    <section
      data-testid="civilization-autonomous-core"

      className="civilization-autonomous-core"
    >
      <h2>ðŸ¤– Civilization Autonomous Intelligence Core</h2>

      <IntelligencePulse />

      <div>
        Adaptation:
        {AutonomousCoreState.adaptationRate}%
      </div>
    </section>
  );
}
