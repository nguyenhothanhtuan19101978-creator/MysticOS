interface Props {
  resonance?: number;
}

export function TemplePresenceAura({ resonance = 1 }: Props) {
  return (
    <div
      data-temple-presence-aura="true"

      data-resonance={resonance}
    ></div>
  );
}
