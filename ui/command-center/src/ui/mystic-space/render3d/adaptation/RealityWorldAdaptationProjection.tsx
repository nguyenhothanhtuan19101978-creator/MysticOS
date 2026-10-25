import { RealityWorldAdaptationRuntime } from "../runtime/RealityWorldAdaptationRuntime";

export function RealityWorldAdaptationProjection() {
  const runtime = new RealityWorldAdaptationRuntime();

  const state = runtime.create();

  return (
    <group
      data-world-adaptation="true"

      data-mode={state.adaptationMode}

      data-autonomous={state.autonomous}
    >
      <mesh>
        <sphereGeometry
          args={[
            1.5,

            32,

            32,
          ]}
        />

        <meshStandardMaterial />
      </mesh>
    </group>
  );
}
