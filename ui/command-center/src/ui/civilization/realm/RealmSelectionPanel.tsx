import { CivilizationRealms } from "./RealmRegistry";

export function RealmSelectionPanel() {
  return (
    <section
      data-testid="realm-selection-panel"

      className="realm-selection-panel"
    >
      {CivilizationRealms.map((realm) => (
        <div
          key={realm.id}

          className="realm-node"
        >
          {realm.name}
        </div>
      ))}
    </section>
  );
}
