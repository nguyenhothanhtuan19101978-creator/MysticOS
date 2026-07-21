import { navigationEngine } from "../../../core/navigation/NavigationEngine";

export function useTravel() {
  function startTravel(sceneId: string) {
    navigationEngine.enter(sceneId);
  }

  return {
    startTravel,
  };
}