import { RealitySpatialCivilizationEvolutionRuntime } from "../runtime/RealitySpatialCivilizationEvolutionRuntime";

interface Props {
  memory?: number;

  governance?: number;

  adaptation?: number;
}

export function RealitySpatialCivilizationEvolutionProjection({
  memory = 0.9,

  governance = 0.9,

  adaptation = 0.9,
}: Props) {
  const evolution = new RealitySpatialCivilizationEvolutionRuntime().evolve(
    memory,

    governance,

    adaptation,
  );

  return (
    <group
      data-spatial-civilization-evolution="true"

      data-evolution-state={evolution.evolutionState}

      data-evolution-rate={evolution.evolutionRate}
    ></group>
  );
}
