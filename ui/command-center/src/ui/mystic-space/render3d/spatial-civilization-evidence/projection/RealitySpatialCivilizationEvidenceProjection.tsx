import { RealitySpatialCivilizationEvidenceRuntime } from "../runtime/RealitySpatialCivilizationEvidenceRuntime";

interface Props {
  intelligence?: number;

  decision?: number;

  memory?: number;
}

export function RealitySpatialCivilizationEvidenceProjection({
  intelligence = 0.9,

  decision = 0.9,

  memory = 0.9,
}: Props) {
  const evidence = new RealitySpatialCivilizationEvidenceRuntime().evaluate(
    intelligence,

    decision,

    memory,
  );

  return (
    <group
      data-spatial-civilization-evidence="true"

      data-evidence-state={evidence.evidenceState}

      data-evidence-level={evidence.decisionEvidence}
    ></group>
  );
}
