import type { RealityMaterialState } from "../contracts/RealityMaterialState";

export class RealityMaterialRuntime {
  private materials: RealityMaterialState[] = [];

  register(material: RealityMaterialState) {
    this.materials.push(material);
  }

  getMaterials() {
    return this.materials;
  }
}
