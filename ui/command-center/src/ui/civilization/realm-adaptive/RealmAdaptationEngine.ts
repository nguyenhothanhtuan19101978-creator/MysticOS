import { CurrentRealmAdaptiveState } from "./RealmAdaptiveState";

export function RealmAdaptationEngine() {
  return {
    observe() {
      return {
        realm: CurrentRealmAdaptiveState.realmName,

        intelligence: CurrentRealmAdaptiveState.intelligenceLevel,
      };
    },

    adapt() {
      return {
        rate: CurrentRealmAdaptiveState.adaptationRate,

        sync: CurrentRealmAdaptiveState.civilizationSync,
      };
    },
  };
}
