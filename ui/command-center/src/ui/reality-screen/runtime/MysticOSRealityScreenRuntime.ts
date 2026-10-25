import { getScreenLayers } from "../activation/RealityScreenLayers";

export class MysticOSRealityScreenRuntime {
  activate() {
    return {
      screen: "MysticOS Main Reality Screen",

      layers: getScreenLayers(),

      active: true,

      observerConnected: true,
    };
  }
}
