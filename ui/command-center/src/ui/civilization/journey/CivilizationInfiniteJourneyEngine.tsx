import { JourneyEvolutionTracker } from "./JourneyEvolutionTracker";

import { CurrentInfiniteJourney } from "./InfiniteJourneyState";

export function CivilizationInfiniteJourneyEngine() {
  const evolution = JourneyEvolutionTracker();

  return (
    <section
      data-testid="civilization-infinite-journey-engine"

      className="civilization-infinite-journey-engine"
    >
      <h2>ðŸŒŒ Civilization Infinite Journey Engine</h2>

      <div>
        Phase:
        {CurrentInfiniteJourney.phase}
      </div>

      <div>
        Realm:
        {CurrentInfiniteJourney.currentRealm}
      </div>

      <div>
        Discovered:
        {evolution.level}
        Realms
      </div>

      <div>
        Energy:
        {evolution.energy}%
      </div>
    </section>
  );
}
