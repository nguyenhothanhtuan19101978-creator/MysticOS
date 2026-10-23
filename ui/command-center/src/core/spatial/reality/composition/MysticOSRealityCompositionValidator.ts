interface RealityCompositionInstance {
  layers: unknown[];
}

export class MysticOSRealityCompositionValidator {
  validate(instance: RealityCompositionInstance) {
    return {
      valid: instance.layers.length > 0,
      reason: instance.layers.length > 0 ? "layers-present" : "empty-reality",
    };
  }
}