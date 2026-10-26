import type { MysticOSSpatialSurfaceContract } from "./MysticOSSpatialSurfaceContract";
import type { MysticOSTempleRealityRenderBindingContract } from "../../engine/temple/MysticOSTempleRealityRenderBindingContract";

export class MysticOSTempleSpatialSurfaceBridge {
  connect(
    surface: Pick<MysticOSSpatialSurfaceContract, "surfaceId">,
    temple: Pick<MysticOSTempleRealityRenderBindingContract, "templeId">
  ) {
    return {
      surface: surface.surfaceId,
      temple: temple.templeId,
      state: "temple-surface-connected"
    };
  }
}
