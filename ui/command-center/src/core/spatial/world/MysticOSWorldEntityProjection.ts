interface MysticOSWorldEntitySource {
  id: string;
  zones: unknown[];
  entities: unknown[];
}

export class MysticOSWorldEntityProjection {
  project(world: MysticOSWorldEntitySource) {
    return {
      worldId: world.id,
      zones: world.zones,
      entities: world.entities,
      state: "spatialized"
    };
  }
}