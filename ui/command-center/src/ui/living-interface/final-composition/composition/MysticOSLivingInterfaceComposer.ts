import { getFinalLayers } from "./FinalRealityLayers";

export class MysticOSLivingInterfaceComposer {
  compose() {
    return {
      name: "MysticOS Living Interface",

      layers: getFinalLayers(),

      responsive: true,

      state: "ACTIVE",
    };
  }
}
