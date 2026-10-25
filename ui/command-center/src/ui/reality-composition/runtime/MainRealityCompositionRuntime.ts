import { getRealityLayers } from "../runtime/RealityLayerRegistry";

export class MainRealityCompositionRuntime {
  compose() {
    return {
      layers: getRealityLayers(),

      state: "ACTIVE",
    };
  }
}
