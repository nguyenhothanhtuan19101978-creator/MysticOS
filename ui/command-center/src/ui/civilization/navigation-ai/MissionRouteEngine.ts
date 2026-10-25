import { CurrentNavigatorState } from "./AutonomousNavigatorState";

export function MissionRouteEngine() {
  return {
    calculate() {
      return {
        from: CurrentNavigatorState.currentRealm,

        to: CurrentNavigatorState.targetRealm,

        confidence: CurrentNavigatorState.routeConfidence,
      };
    },
  };
}
