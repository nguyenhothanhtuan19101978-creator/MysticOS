import { RealitySpatialIntelligenceMemoryRuntime } from "../runtime/RealitySpatialIntelligenceMemoryRuntime";

interface Props {
  spatialAwareness?: number;

  intelligenceLevel?: number;

  previousMemory?: number[];
}

export function RealitySpatialIntelligenceMemoryProjection({
  spatialAwareness = 0.8,

  intelligenceLevel = 0.8,

  previousMemory = [0.7, 0.75],
}: Props) {
  const memory = new RealitySpatialIntelligenceMemoryRuntime().bind(
    spatialAwareness,

    intelligenceLevel,

    previousMemory,
  );

  return (
    <group
      data-spatial-memory-binding="true"

      data-continuity-score={memory.continuityScore}

      data-memory-resonance={memory.memoryResonance}

      data-persistence-mode={memory.persistenceMode}
    ></group>
  );
}
