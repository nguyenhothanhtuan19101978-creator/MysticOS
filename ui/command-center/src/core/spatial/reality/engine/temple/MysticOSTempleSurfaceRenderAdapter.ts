interface TempleSurfaceBinding {
  templeId: string;
}

interface TempleSurface {
  surfaceId: string;
}

export class MysticOSTempleSurfaceRenderAdapter {
  attach(binding: TempleSurfaceBinding, surface: TempleSurface) {
    return {
      temple: binding.templeId,
      surface: surface.surfaceId,
      state: "temple-render-active",
    };
  }
}