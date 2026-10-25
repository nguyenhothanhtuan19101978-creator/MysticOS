import { RealitySpatialIntelligenceEvidenceRuntime } from "../runtime/RealitySpatialIntelligenceEvidenceRuntime";

interface Props {
  awareness?: number;

  feedback?: number;

  memory?: number;
}

export function RealitySpatialIntelligenceEvidenceProjection({
  awareness = 0.9,

  feedback = 0.9,

  memory = 0.9,
}: Props) {
  const evidence = new RealitySpatialIntelligenceEvidenceRuntime().observe(
    awareness,

    feedback,

    memory,
  );

  return (
    <group
      data-spatial-evidence-awareness="true"

      data-observation-state={evidence.observationState}

      data-confidence={evidence.confidence}

      data-evidence-score={evidence.evidenceScore}
    ></group>
  );
}
