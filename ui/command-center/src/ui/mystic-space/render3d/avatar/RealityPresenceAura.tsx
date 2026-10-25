interface Props {
  intensity: number;
}

export function RealityPresenceAura({ intensity }: Props) {
  return (
    <pointLight
      color="#8866ff"

      intensity={intensity}

      distance={5}
    />
  );
}
