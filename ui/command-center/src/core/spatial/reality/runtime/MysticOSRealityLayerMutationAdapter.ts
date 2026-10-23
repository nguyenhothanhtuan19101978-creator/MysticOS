interface MysticOSRealityLayer {
  id: string;
  state: string;
}

interface MysticOSRealityLayerUpdate {
  state: string;
}

export class MysticOSRealityLayerMutationAdapter {
  apply(layer: MysticOSRealityLayer, update: MysticOSRealityLayerUpdate) {
    return {
      id: layer.id,
      previous: layer.state,
      current: update.state,
      updated: true
    };
  }
}