export interface CouncilConsultationHistoryEntry {
  readonly id: string;
  readonly requester: string;
  readonly question: string;
  readonly kind: string;
  readonly answer: string;
  readonly references: readonly string[];
  readonly grounded: boolean;
  readonly createdAt: string;
}

export interface CouncilConsultationHistoryQuery {
  readonly requester?: string;
  readonly limit?: number;
}

export interface CouncilConsultationHistoryResult {
  readonly entries: readonly CouncilConsultationHistoryEntry[];
  readonly count: number;
}
