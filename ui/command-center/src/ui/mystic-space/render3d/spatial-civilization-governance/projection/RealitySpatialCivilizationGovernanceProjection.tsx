import { RealitySpatialCivilizationGovernanceRuntime } from "../runtime/RealitySpatialCivilizationGovernanceRuntime";

interface Props {
  intelligence?: number;

  memory?: number;

  ethics?: number;
}

export function RealitySpatialCivilizationGovernanceProjection({
  intelligence = 0.9,

  memory = 0.9,

  ethics = 0.9,
}: Props) {
  const governance = new RealitySpatialCivilizationGovernanceRuntime().govern(
    intelligence,

    memory,

    ethics,
  );

  return (
    <group
      data-spatial-civilization-governance="true"

      data-governance-state={governance.governanceState}

      data-decision-integrity={governance.decisionIntegrity}
    ></group>
  );
}
