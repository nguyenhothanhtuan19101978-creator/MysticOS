import { RealitySpatialIntelligenceRuntime } from "../runtime/RealitySpatialIntelligenceRuntime";

interface Props {
  environmentFeedback?: number;

  materialEvolution?: number;

  energyResonance?: number;
}

export function RealitySpatialIntelligenceProjection({
  environmentFeedback = 0.8,

  materialEvolution = 0.8,

  energyResonance = 0.8,
}: Props) {
  const state = new RealitySpatialIntelligenceRuntime().evaluate(
    environmentFeedback,

    materialEvolution,

    energyResonance,
  );

  return (
    <group
      data-spatial-intelligence="true"

      data-awareness={state.spatialAwareness}

      data-decision-mode={state.decisionMode}

      data-intelligence-level={state.intelligenceLevel}
    ></group>
  );
}
