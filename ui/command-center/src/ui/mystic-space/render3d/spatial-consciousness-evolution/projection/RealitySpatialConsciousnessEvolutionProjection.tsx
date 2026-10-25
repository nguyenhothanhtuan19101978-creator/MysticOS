import { RealitySpatialConsciousnessEvolutionRuntime } from "../runtime/RealitySpatialConsciousnessEvolutionRuntime";

interface Props {
  resonance?: number;

  presence?: number;

  feedback?: number;
}

export function RealitySpatialConsciousnessEvolutionProjection({
  resonance = 0.9,

  presence = 0.9,

  feedback = 0.9,
}: Props) {
  const evolution = new RealitySpatialConsciousnessEvolutionRuntime().evolve(
    resonance,

    presence,

    feedback,
  );

  return (
    <group
      data-consciousness-evolution-loop="true"

      data-evolution-state={evolution.evolutionState}

      data-growth-factor={evolution.growthFactor}
    ></group>
  );
}
