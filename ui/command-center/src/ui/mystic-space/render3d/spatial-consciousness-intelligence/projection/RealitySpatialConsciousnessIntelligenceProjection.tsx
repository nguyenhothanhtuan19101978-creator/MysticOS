import { RealitySpatialConsciousnessIntelligenceRuntime } from "../runtime/RealitySpatialConsciousnessIntelligenceRuntime";

interface Props {
  evolution?: number;

  resonance?: number;

  awareness?: number;
}

export function RealitySpatialConsciousnessIntelligenceProjection({
  evolution = 0.9,

  resonance = 0.9,

  awareness = 0.9,
}: Props) {
  const intelligence =
    new RealitySpatialConsciousnessIntelligenceRuntime().analyze(
      evolution,

      resonance,

      awareness,
    );

  return (
    <group
      data-consciousness-intelligence="true"

      data-intelligence-state={intelligence.intelligenceState}

      data-intelligence-level={intelligence.intelligenceLevel}
    ></group>
  );
}
