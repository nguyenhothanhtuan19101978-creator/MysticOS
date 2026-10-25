import type { CivilizationRealmNode } from "./WorldMapState";

interface Props {
  realm: CivilizationRealmNode;
}

export function RealmNode({ realm }: Props) {
  return (
    <div
      data-testid="realm-node"

      className="realm-node"

      data-state={realm.state}

      style={{
        left: realm.position.x + "%",

        top: realm.position.y + "%",
      }}
    >
      {realm.name}
    </div>
  );
}
