interface MysticOSWorldLighting {
  intensity: number;
  ambientLevel: number;
}

interface MysticOSWorldAtmosphere {
  state: string;
  density: number;
}

export class MysticOSWorldEnvironmentProjectionAdapter {
  project(lighting: MysticOSWorldLighting, atmosphere: MysticOSWorldAtmosphere) {
    return {
      lighting: {
        intensity: lighting.intensity,
        ambient: lighting.ambientLevel
      },
      atmosphere: {
        state: atmosphere.state,
        density: atmosphere.density
      }
    };
  }
}