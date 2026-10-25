import { CivilizationWorldNodes } from "./WorldMapState";

import { RealmNode } from "./RealmNode";

export function CivilizationWorldMap() {
  return (
    <section
      data-testid="civilization-world-map"

      className="civilization-world-map"
    >
      {CivilizationWorldNodes.map((realm) => (
        <RealmNode
          key={realm.id}

          realm={realm}
        />
      ))}
    </section>
  );
}
