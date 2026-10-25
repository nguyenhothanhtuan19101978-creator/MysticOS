import type { RealityIntelligenceEvidenceContract } from "../contracts/RealityIntelligenceEvidenceContract";

interface Props {
  evidence: RealityIntelligenceEvidenceContract;
}

export function RealityAwarenessSurfaceProjection({ evidence }: Props) {
  return (
    <group
      data-reality-awareness="true"

      data-evidence-id={evidence.evidenceId}

      data-confidence={evidence.confidence}
    >
      <mesh>
        <sphereGeometry args={[0.5 + evidence.confidence, 32, 32]} />

        <meshStandardMaterial wireframe />
      </mesh>
    </group>
  );
}
