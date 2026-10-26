import type { MysticOSRealityInstanceContract } from "./MysticOSRealityInstanceContract";

export class MysticOSRealityCompositionValidator {
  validate(instance: MysticOSRealityInstanceContract): {
    valid: boolean;
    reason: "layers-present" | "empty-reality";
  } {
    const valid = instance.layers.length > 0;

    return {
      valid,
      reason: valid ? "layers-present" : "empty-reality",
    };
  }
}
