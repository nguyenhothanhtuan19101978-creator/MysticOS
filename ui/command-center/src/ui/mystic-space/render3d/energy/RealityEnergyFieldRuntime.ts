import type { RealityEnergyFieldState } from "../contracts/RealityEnergyFieldState";

export class RealityEnergyFieldRuntime {
  private fields: RealityEnergyFieldState[] = [];

  register(field: RealityEnergyFieldState) {
    this.fields.push(field);
  }

  getFields() {
    return this.fields;
  }
}
