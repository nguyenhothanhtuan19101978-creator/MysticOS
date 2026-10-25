import { CurrentRealmArrival } from "./RealmArrivalState";

export function ArrivalConsciousnessPulse() {
  return (
    <div
      data-testid="arrival-consciousness-pulse"

      className="arrival-consciousness-pulse"
    >
      ðŸŒŒ Realm Arrival Consciousness
      <div>
        Status:
        {CurrentRealmArrival.status}
      </div>
      <div>
        Recognition:
        {CurrentRealmArrival.recognitionLevel}%
      </div>
      <div>
        Sync:
        {CurrentRealmArrival.environmentSync}%
      </div>
    </div>
  );
}
