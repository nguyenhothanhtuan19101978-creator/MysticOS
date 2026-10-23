import type { CouncilDecisionMemoryRecord } from "../../bicanh/consultation/memory/CouncilDecisionMemoryContract";
import type { FounderCouncilDecisionContext } from "./FounderCouncilDecisionContext";

export class FounderCouncilDecisionProjection {
  project(
    record: CouncilDecisionMemoryRecord,
  ): FounderCouncilDecisionContext {
    return {
      question: record.question,
      decision: record.answer,
      source: "COUNCIL",
      timestamp: Date.now(),
    };
  }
}