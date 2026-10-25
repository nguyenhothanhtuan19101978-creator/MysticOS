import type { CivilizationGovernanceIntelligenceContract } from "../contracts/CivilizationGovernanceIntelligenceContract";

interface Props {
  governance: CivilizationGovernanceIntelligenceContract;
}

export function CivilizationGovernanceProjection({ governance }: Props) {
  return (
    <group
      data-civilization-governance="true"

      data-governance-level={governance.governanceLevel}

      data-stability={governance.stability}

      data-alignment={governance.ethicalAlignment}

      data-directive={governance.governanceDirective}
    >
      <mesh>
        <sphereGeometry args={[1 + governance.governanceLevel, 32, 32]} />

        <meshStandardMaterial wireframe />
      </mesh>
    </group>
  );
}
