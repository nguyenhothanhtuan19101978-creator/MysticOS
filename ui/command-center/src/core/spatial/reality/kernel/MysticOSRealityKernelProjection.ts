interface RealityKernel {
  realityId: string;
  layers: unknown;
  runtimeState: string;
  active: boolean;
}

export class MysticOSRealityKernelProjection {
  project(kernel: RealityKernel) {
    return {
      id: kernel.realityId,
      layers: kernel.layers,
      state: kernel.runtimeState,
      ready: kernel.active,
    };
  }
}