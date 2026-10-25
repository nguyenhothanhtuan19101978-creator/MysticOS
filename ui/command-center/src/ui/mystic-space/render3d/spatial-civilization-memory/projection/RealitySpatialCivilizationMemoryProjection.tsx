import { RealitySpatialCivilizationMemoryRuntime } from "../runtime/RealitySpatialCivilizationMemoryRuntime";

interface Props {
  civilization?: number;

  history?: number;

  awareness?: number;
}

export function RealitySpatialCivilizationMemoryProjection({
  civilization = 0.9,

  history = 0.9,

  awareness = 0.9,
}: Props) {
  const memory = new RealitySpatialCivilizationMemoryRuntime().synchronize(
    civilization,

    history,

    awareness,
  );

  return (
    <group
      data-spatial-civilization-memory="true"

      data-memory-state={memory.memoryState}

      data-memory-continuity={memory.historicalContinuity}
    ></group>
  );
}
