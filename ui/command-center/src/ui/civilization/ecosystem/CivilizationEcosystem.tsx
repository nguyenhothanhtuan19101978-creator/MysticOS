import { RealmEnergyStates } from "./RealmEnergyState";

import { DynamicRealmNode } from "./DynamicRealmNode";

export function CivilizationEcosystem() {
  return (
    <section
      data-testid="civilization-ecosystem"

      className="civilization-ecosystem"
    >
      {RealmEnergyStates.map((realm) => (
        <DynamicRealmNode
          key={realm.realmId}

          realm={realm}
        />
      ))}
    </section>
  );
}
