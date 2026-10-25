import { RealityMemoryEvidenceRuntime } from "./runtime/RealityMemoryEvidenceRuntime";

export function RealityMemoryEvidenceSurface() {
  const evidence = new RealityMemoryEvidenceRuntime().create();

  return (
    <group
      data-reality-memory-evidence="true"

      data-memory-confidence={evidence.evidenceConfidence}
    >
      <mesh
        position={[
          0,

          1.5,

          0,
        ]}
      >
        <sphereGeometry
          args={[
            0.35,

            32,

            32,
          ]}
        />

        <meshStandardMaterial emissiveIntensity={evidence.evidenceConfidence} />
      </mesh>
    </group>
  );
}
