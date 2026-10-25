import { MysticTempleEmotionalResonanceRuntime } from "../runtime/MysticTempleEmotionalResonanceRuntime";

interface Props {
  worldSignal?: number;

  intelligenceSignal?: number;

  presenceSignal?: number;
}

export function MysticTempleEmotionalResonanceProjection({
  worldSignal = 0.9,

  intelligenceSignal = 0.9,

  presenceSignal = 0.9,
}: Props) {
  const resonance = new MysticTempleEmotionalResonanceRuntime().synchronize(
    worldSignal,

    intelligenceSignal,

    presenceSignal,
  );

  return (
    <div
      data-temple-emotional-resonance="true"

      data-resonance-state={resonance.resonanceState}

      data-resonance-level={resonance.resonanceLevel}
    ></div>
  );
}
