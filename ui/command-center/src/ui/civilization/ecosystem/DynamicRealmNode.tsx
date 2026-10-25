import type { RealmEnergyState } from "./RealmEnergyState";

interface Props {
  realm: RealmEnergyState;
}

export function DynamicRealmNode({ realm }: Props) {
  return (
    <div
      data-testid="dynamic-realm-node"

      className="dynamic-realm-node"

      data-activity={realm.activity}
    >
      <div>{realm.realmId}</div>

      <div>
        Energy:
        {realm.energy}%
      </div>

      <div>{realm.flow}</div>
    </div>
  );
}
