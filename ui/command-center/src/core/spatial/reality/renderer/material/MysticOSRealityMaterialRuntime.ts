import type {
  MysticOSMaterialSurfaceContract
} from "./MysticOSMaterialSurfaceContract";

type MysticOSMaterialProperties = MysticOSMaterialSurfaceContract["properties"];

export class MysticOSRealityMaterialRuntime {
  private materials = new Map<string, MysticOSMaterialSurfaceContract>();

  register(material: MysticOSMaterialSurfaceContract) {
    this.materials.set(material.materialId, material);
  }

  update(materialId: string, properties: Partial<MysticOSMaterialProperties>) {
    const material = this.materials.get(materialId);

    if (!material) return;

    material.properties = {
      ...material.properties,
      ...properties
    };
  }

  resolve(materialId: string) {
    return this.materials.get(materialId);
  }

  all() {
    return Array.from(this.materials.values());
  }
}