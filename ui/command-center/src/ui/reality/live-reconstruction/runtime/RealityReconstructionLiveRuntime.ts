import { getLiveRealityLayers } from "./LiveRealityLayerRegistry";

export class RealityReconstructionLiveRuntime {
  activate() {
    return {
      layers: getLiveRealityLayers(),

      state: "ACTIVE",
    };
  }
}
