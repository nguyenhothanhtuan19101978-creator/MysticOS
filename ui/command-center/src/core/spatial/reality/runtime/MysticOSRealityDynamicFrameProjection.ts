interface MysticOSRealityDynamicRuntime {
  realityId: string;
  state: string;
}

export class MysticOSRealityDynamicFrameProjection {
  project(runtime: MysticOSRealityDynamicRuntime) {
    return {
      realityId: runtime.realityId,
      state: runtime.state,
      ready: true
    };
  }
}