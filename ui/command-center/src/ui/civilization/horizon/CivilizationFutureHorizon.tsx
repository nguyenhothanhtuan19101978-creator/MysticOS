import { FutureRealms } from "./FutureRealmState";

import { HorizonMarker } from "./HorizonMarker";

export function CivilizationFutureHorizon() {
  return (
    <section
      data-testid="civilization-future-horizon"

      className="civilization-future-horizon"
    >
      <h2>ðŸŒŒ Future Civilization Horizon</h2>

      {FutureRealms.map((realm) => (
        <HorizonMarker
          key={realm.id}

          realm={realm}
        />
      ))}
    </section>
  );
}
