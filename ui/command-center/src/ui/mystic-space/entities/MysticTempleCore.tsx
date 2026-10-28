export interface MysticTempleCoreProps {
  onActivate?: () => void;
}

export function MysticTempleCore(
  props: MysticTempleCoreProps
) {

  return (
    <group
      name="mystic-temple-core"
      onClick={() => props.onActivate?.()}
    >
      <mesh>
        <boxGeometry args={[2,0.5,2]} />
        <meshStandardMaterial
          emissive="#222244"
        />
      </mesh>
    </group>
  );
}