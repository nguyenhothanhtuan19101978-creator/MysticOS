import type { CivilizationEvidenceIntelligenceContract } from "../contracts/CivilizationEvidenceIntelligenceContract";

interface Props {
  evidence: CivilizationEvidenceIntelligenceContract;
}

export function CivilizationEvidenceProjection({ evidence }: Props) {
  return (
    <group
      data-civilization-evidence="true"

      data-confidence={evidence.confidenceScore}

      data-decision-evidence={evidence.decisionEvidence}

      data-memory-evidence={evidence.memoryEvidence}

      data-governance-evidence={evidence.governanceEvidence}

      data-evolution-evidence={evidence.evolutionEvidence}
    >
      <mesh>
        <sphereGeometry args={[1 + evidence.confidenceScore, 32, 32]} />

        <meshStandardMaterial wireframe />
      </mesh>
    </group>
  );
}
