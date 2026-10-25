import { CivilizationJourneyMemory } from "./CivilizationJourneyMemory";

export function RealmPathMap() {
  return (
    <div
      data-testid="realm-path-map"

      className="realm-path-map"
    >
      {CivilizationJourneyMemory.map((realm) => (
        <div
          key={realm.realmId}

          className="realm-path-node"
        >
          {realm.realmName}
        </div>
      ))}
    </div>
  );
}
