interface Props {
  onFocus?: () => void;
}

export function MysticTempleInteraction({ onFocus }: Props) {
  return (
    <mesh
      position={[0, 0, 0]}

      onClick={() => {
        console.log("[MysticOS Focus] Temple");

        onFocus?.();
      }}
    >
      <boxGeometry args={[3, 0.1, 3]} />

      <meshBasicMaterial
        transparent

        opacity={0}
      />
    </mesh>
  );
}
