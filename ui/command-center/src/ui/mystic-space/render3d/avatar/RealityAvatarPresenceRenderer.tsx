import { Sphere } from "@react-three/drei";

interface Props {
  energy: number;
}

export function RealityAvatarPresenceRenderer({ energy }: Props) {
  return (
    <group>
      <Sphere args={[0.5, 32, 32]}>
        <meshStandardMaterial
          emissive="#7755ff"

          emissiveIntensity={energy}

          color="#443388"
        />
      </Sphere>
    </group>
  );
}
