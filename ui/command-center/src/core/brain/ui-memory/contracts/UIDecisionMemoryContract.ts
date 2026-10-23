export interface UIDecisionMemoryContract {
  id: string;
  decision: string;
  reason: string;
  authority: string;
  status: "PROPOSED" | "APPROVED" | "REJECTED";
}
