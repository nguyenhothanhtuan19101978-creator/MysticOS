import { OrbitControls } from "@react-three/drei";

export function MysticRealityCameraController() {
  return (
    <OrbitControls
      enableDamping

      dampingFactor={0.08}

      minDistance={3}

      maxDistance={30}
    />
  );
}
