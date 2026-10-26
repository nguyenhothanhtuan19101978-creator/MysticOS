import type { MysticOSTempleRealityRenderBindingContract } from "./MysticOSTempleRealityRenderBindingContract";

export class MysticOSTempleSurfaceRenderAdapter {
  attach(
    binding: MysticOSTempleRealityRenderBindingContract,
    surface: Pick<MysticOSTempleRealityRenderBindingContract, "surfaceId">
  ) {
    return {
      temple: binding.templeId,
      surface: surface.surfaceId,
      state: "temple-render-active"
    };
  }
}
