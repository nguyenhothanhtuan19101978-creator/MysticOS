import type {
  MysticOSMaterialSurfaceContract
} from "./MysticOSMaterialSurfaceContract";

export class MysticOSTempleMaterialProjection {
  project(materials: MysticOSMaterialSurfaceContract[]) {
    return {
      surfaces: materials.map(item => item.materialId),
      state: "temple-surface-ready"
    };
  }
}