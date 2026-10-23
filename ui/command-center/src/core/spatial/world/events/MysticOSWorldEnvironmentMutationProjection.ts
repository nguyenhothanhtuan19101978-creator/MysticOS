interface MysticOSWorldEnvironmentReaction {
  worldId: string;
  lightingChange: unknown;
  atmosphereChange: unknown;
  zoneMutation: unknown;
}

export class MysticOSWorldEnvironmentMutationProjection {
  project(reaction: MysticOSWorldEnvironmentReaction) {
    return {
      worldId: reaction.worldId,
      lighting: reaction.lightingChange,
      atmosphere: reaction.atmosphereChange,
      mutation: reaction.zoneMutation
    };
  }
}