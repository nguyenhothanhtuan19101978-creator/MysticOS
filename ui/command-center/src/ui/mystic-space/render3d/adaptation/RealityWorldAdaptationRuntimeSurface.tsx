import { RealityWorldAdaptationRuntimeBinding } from "../binding/RealityWorldAdaptationRuntimeBinding";

export function RealityWorldAdaptationRuntimeSurface() {
  const binding = new RealityWorldAdaptationRuntimeBinding();

  const state = binding.bind();

  return (
    <group
      data-adaptation-runtime="true"

      data-world-id={state.worldId}

      data-active={state.runtimeActive}

      data-level={state.adaptationLevel}
    >
      <mesh>
        <sphereGeometry
          args={[
            2,

            32,

            32,
          ]}
        />

        <meshStandardMaterial />
      </mesh>
    </group>
  );
}
