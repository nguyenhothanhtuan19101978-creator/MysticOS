export interface Vote {
  memberId: string;

  decisionId: string;

  choice: string;

  confidence: number;

  reasoning: string;
}
