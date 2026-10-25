import { CurrentMemoryOcean } from "./MemoryOceanState";

export function ConsciousnessWave() {
  return (
    <div
      data-testid="consciousness-wave"

      className="consciousness-wave"
    >
      ðŸŒŠ Consciousness Wave
      <div>
        Depth:
        {CurrentMemoryOcean.depth}
      </div>
      <div>
        Level:
        {CurrentMemoryOcean.consciousnessLevel}%
      </div>
      <div>
        Waves:
        {CurrentMemoryOcean.memoryWaves}
      </div>
    </div>
  );
}
