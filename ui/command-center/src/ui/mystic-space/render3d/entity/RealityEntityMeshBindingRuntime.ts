import type { RealityEntityMeshBinding } from "../contracts/RealityEntityMeshBinding";

export class RealityEntityMeshBindingRuntime {
  private bindings: RealityEntityMeshBinding[] = [];

  bind(binding: RealityEntityMeshBinding) {
    this.bindings.push(binding);
  }

  getBindings() {
    return this.bindings;
  }
}
