import { PortalActivationPulse } from "./PortalActivationPulse";

import { RealityGateEngine } from "./RealityGateEngine";

export function CivilizationRealityPortalGenesis() {
  const gate = RealityGateEngine();

  const transition = gate.transition();

  return (
    <section
      data-testid="civilization-reality-portal-genesis"

      className="civilization-reality-portal-genesis"
    >
      <h2>ðŸŒ€ Civilization Reality Portal Genesis</h2>

      <PortalActivationPulse />

      <div>
        Transition Level:
        {transition.level}%
      </div>

      <div>
        Status:
        {transition.status}
      </div>
    </section>
  );
}
