import type {
  MysticOSRealityInstanceContract
} from "../composition/MysticOSRealityInstanceContract";

export class MysticOSRealityRuntimeRecompositionAdapter {
  recompose(
    reality: MysticOSRealityInstanceContract,
    updates: unknown[]
  ) {
    return {
      realityId: reality.id,
      layers: reality.layers,
      updates: updates.length,
      state: "recomposed"
    };
  }
}
