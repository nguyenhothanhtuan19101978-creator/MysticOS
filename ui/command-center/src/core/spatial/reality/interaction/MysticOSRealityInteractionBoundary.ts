interface RealityInteraction {
  strength: number;
}

export class MysticOSRealityInteractionBoundary {
  allow(interaction: RealityInteraction) {
    return {
      allowed: interaction.strength <= 1,
      reason: interaction.strength <= 1
        ? "valid-interaction"
        : "restricted",
    };
  }
}