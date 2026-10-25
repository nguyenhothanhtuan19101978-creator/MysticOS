import { getRealityBindings } from "../binding/RealitySurfaceBindingRegistry";

export class RealitySurfaceBindingRuntime {
  bind() {
    return getRealityBindings().map((item) => ({
      ...item,

      connected: true,
    }));
  }
}
