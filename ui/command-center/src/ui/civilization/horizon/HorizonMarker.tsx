import type { FutureRealm } from "./FutureRealmState";

interface Props {
  realm: FutureRealm;
}

export function HorizonMarker({ realm }: Props) {
  return (
    <div
      data-testid="horizon-marker"

      className="horizon-marker"

      data-status={realm.status}
    >
      <div>{realm.name}</div>

      <div>
        Prediction:
        {realm.probability}%
      </div>
    </div>
  );
}
