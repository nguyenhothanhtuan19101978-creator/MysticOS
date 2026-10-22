import type {
  ConsultationEvidenceGrounding,
  ConsultationEvidenceReference,
} from "./ConsultationEvidenceGroundingContract";

export class ConsultationEvidenceGroundingBuilder {
  build(
    references: readonly ConsultationEvidenceReference[],
  ): ConsultationEvidenceGrounding {
    return {
      grounded: references.length > 0,

      references,

      createdAt: new Date().toISOString(),
    };
  }
}
