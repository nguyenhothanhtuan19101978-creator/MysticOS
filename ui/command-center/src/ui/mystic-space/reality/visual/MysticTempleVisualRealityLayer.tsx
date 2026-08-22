import { useMemo } from "react";
import { MysticTempleVisualRealityRuntime } from "./MysticTempleVisualRealityRuntime";

export function MysticTempleVisualRealityLayer() {
  const runtime = useMemo(
    () => new MysticTempleVisualRealityRuntime(),
    []
  );

  const state = runtime.getVisualState();

  return (
    <group name="MysticTempleVisualRealityLayer">
      <primitive object={runtime} />
      <mesh name="TempleRealityPresence">
        <sphereGeometry args={[0.01, 8, 8]} />
        <meshBasicMaterial transparent opacity={state.atmosphere * 0.1} />
      </mesh>
    </group>
  );
}