import { NavigatorDecisionPulse } from "./NavigatorDecisionPulse";

import { MissionRouteEngine } from "./MissionRouteEngine";

export function CivilizationAutonomousMissionNavigator() {
  const route = MissionRouteEngine().calculate();

  return (
    <section
      data-testid="civilization-autonomous-mission-navigator"

      className="civilization-autonomous-mission-navigator"
    >
      <h2>ðŸš€ Civilization Autonomous Mission Navigator</h2>

      <NavigatorDecisionPulse />

      <div>
        Route:
        {route.from}
        â†’
        {route.to}
      </div>
    </section>
  );
}
