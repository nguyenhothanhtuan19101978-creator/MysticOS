import { TempleMotionPulse } from "./TempleMotionPulse";

import { TempleResponseEngine } from "./TempleResponseEngine";

export function CivilizationLivingTemple() {
  const response = TempleResponseEngine().process();

  return (
    <section
      data-testid="civilization-living-temple"

      className="civilization-living-temple"
    >
      <h2>ðŸ› Civilization Living Temple</h2>

      <TempleMotionPulse />

      <div>
        Intelligence Signal:
        {response.signal}
      </div>

      <div>
        Atmosphere:
        {response.atmosphere}%
      </div>
    </section>
  );
}
