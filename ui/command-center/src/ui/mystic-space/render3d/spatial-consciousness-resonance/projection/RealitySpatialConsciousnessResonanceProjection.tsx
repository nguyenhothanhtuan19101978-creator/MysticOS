import { RealitySpatialConsciousnessResonanceRuntime } from "../runtime/RealitySpatialConsciousnessResonanceRuntime";

interface Props {
  presence?: number;

  memory?: number;

  feedback?: number;
}

export function RealitySpatialConsciousnessResonanceProjection({
  presence = 0.9,

  memory = 0.9,

  feedback = 0.9,
}: Props) {
  const resonance = new RealitySpatialConsciousnessResonanceRuntime().adapt(
    presence,

    memory,

    feedback,
  );

  return (
    <group
      data-consciousness-resonance="true"

      data-adaptation-state={resonance.adaptationState}

      data-resonance-strength={resonance.resonanceStrength}
    ></group>
  );
}
