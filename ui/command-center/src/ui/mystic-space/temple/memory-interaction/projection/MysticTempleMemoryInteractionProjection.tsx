import { MysticTempleMemoryInteractionRuntime } from "../runtime/MysticTempleMemoryInteractionRuntime";

interface Props {
  memoryActivity?: number;

  confidence?: number;

  presence?: number;
}

export function MysticTempleMemoryInteractionProjection({
  memoryActivity = 0.9,

  confidence = 0.9,

  presence = 0.9,
}: Props) {
  const memory = new MysticTempleMemoryInteractionRuntime().synchronize(
    memoryActivity,

    confidence,

    presence,
  );

  return (
    <div
      data-temple-memory-interaction="true"

      data-memory-state={memory.memoryState}

      data-memory-resonance={memory.memoryResonance}
    ></div>
  );
}
