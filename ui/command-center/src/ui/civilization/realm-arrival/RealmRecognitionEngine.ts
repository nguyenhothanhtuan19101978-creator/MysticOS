import { CurrentRealmArrival } from "./RealmArrivalState";

export function RealmRecognitionEngine() {
  return {
    recognize() {
      return {
        realm: CurrentRealmArrival.currentRealm,

        level: CurrentRealmArrival.recognitionLevel,
      };
    },

    sync() {
      return {
        environment: CurrentRealmArrival.environmentSync,

        energy: CurrentRealmArrival.arrivalEnergy,
      };
    },
  };
}
