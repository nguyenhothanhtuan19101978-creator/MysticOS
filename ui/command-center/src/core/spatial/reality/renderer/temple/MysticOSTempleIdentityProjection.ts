interface MysticOSTempleBinding {
  identity: string;
  sceneId: string;
}

export class MysticOSTempleIdentityProjection {
  project(binding: MysticOSTempleBinding) {
    return {
      identity: binding.identity,
      scene: binding.sceneId,
      state: "temple-render-ready"
    };
  }
}