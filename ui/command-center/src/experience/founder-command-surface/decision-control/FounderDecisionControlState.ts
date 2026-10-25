export type FounderDecisionControlStatus =
  | "DRAFT"
  | "CONFIRMED"
  | "FORWARDED"
  | "COMPLETED";


export interface FounderDecisionControlState {

  decisionId: string;

  statement: string;

  status: FounderDecisionControlStatus;

  updatedAt: number;

}

