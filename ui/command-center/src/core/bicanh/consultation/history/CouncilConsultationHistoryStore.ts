import type {
  BicanhConsultationResponse,
} from "../BicanhConsultationContract";

import type {
  CouncilConsultationHistoryEntry,
  CouncilConsultationHistoryQuery,
  CouncilConsultationHistoryResult,
} from "./CouncilConsultationHistoryContract";

export class CouncilConsultationHistoryStore {
  private readonly entries:
    CouncilConsultationHistoryEntry[] = [];

  record(
    requester: string,
    consultation: BicanhConsultationResponse,
  ): CouncilConsultationHistoryEntry {
    const entry: CouncilConsultationHistoryEntry = {
      id: `consultation-${Date.now()}-${this.entries.length + 1}`,
      requester,
      question: consultation.question,
      kind: "CONSULTATION",
      answer: consultation.answer,
      references: consultation.references,
      grounded: consultation.grounding.grounded,
      createdAt: consultation.createdAt,
    };

    this.entries.push(entry);

    return entry;
  }

  query(
    request: CouncilConsultationHistoryQuery = {},
  ): CouncilConsultationHistoryResult {
    let entries = [...this.entries];

    if (request.requester) {
      entries = entries.filter(
        entry =>
          entry.requester === request.requester,
      );
    }

    if (
      request.limit !== undefined &&
      request.limit >= 0
    ) {
      entries = entries.slice(-request.limit);
    }

    return {
      entries,
      count: entries.length,
    };
  }

  all(): readonly CouncilConsultationHistoryEntry[] {
    return [...this.entries];
  }

  clear(): void {
    this.entries.length = 0;
  }
}
