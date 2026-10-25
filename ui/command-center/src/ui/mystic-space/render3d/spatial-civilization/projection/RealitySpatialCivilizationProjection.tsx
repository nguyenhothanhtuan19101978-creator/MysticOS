import { RealitySpatialCivilizationRuntime } from "../runtime/RealitySpatialCivilizationRuntime";

interface Props {
  awareness?: number;

  memory?: number;

  adaptation?: number;
}

export function RealitySpatialCivilizationProjection({
  awareness = 0.9,

  memory = 0.9,

  adaptation = 0.9,
}: Props) {
  const civilization = new RealitySpatialCivilizationRuntime().evolve(
    awareness,

    memory,

    adaptation,
  );

  return (
    <group
      data-spatial-civilization="true"

      data-civilization-state={civilization.civilizationState}

      data-civilization-memory={civilization.civilizationMemory}
    ></group>
  );
}
