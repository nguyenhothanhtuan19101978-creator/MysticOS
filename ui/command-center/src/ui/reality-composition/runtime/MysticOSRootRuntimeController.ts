import { RealitySurfaceBindingRuntime } from "./RealitySurfaceBindingRuntime";

export class MysticOSRootRuntimeController {
  private binding = new RealitySurfaceBindingRuntime();

  start() {
    return {
      state: "ACTIVE",

      bindings: this.binding.bind(),
    };
  }
}
