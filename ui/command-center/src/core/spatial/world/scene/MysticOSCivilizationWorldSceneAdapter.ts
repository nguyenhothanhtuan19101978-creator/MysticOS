interface MysticOSCivilizationWorld {
  id: string | number;
}

export class MysticOSCivilizationWorldSceneAdapter {
  create(world: MysticOSCivilizationWorld) {
    return {
      id: `world-${world.id}`,
      type: "civilization-world",
      children: [],
      visible: true,
    };
  }
}