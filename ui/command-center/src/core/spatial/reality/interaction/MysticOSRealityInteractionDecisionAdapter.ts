interface RealityInteraction {
  sourceLayer: string;
  targetLayer: string;
  interaction: unknown;
  strength: number;
}

export class MysticOSRealityInteractionDecisionAdapter {
  evaluate(interaction: RealityInteraction) {
    return {
      source: interaction.sourceLayer,
      target: interaction.targetLayer,
      effect: interaction.interaction,
      intensity: interaction.strength,
    };
  }
}