import type { MysticOSMaterialSurfaceContract } from "./MysticOSMaterialSurfaceContract";

export interface MysticOSMaterialRendererBoundary {
  apply(material: MysticOSMaterialSurfaceContract): unknown;
  release(): void;
}