import { CouncilDecisionMemoryStore } from "../../bicanh/consultation/memory/CouncilDecisionMemoryStore";
import { FounderCouncilDecisionContext } from "./FounderCouncilDecisionContext";

export class FounderCouncilMemoryBridge {
  constructor(
    private readonly memory: CouncilDecisionMemoryStore
  ) {}

  latest(): FounderCouncilDecisionContext[] {
    return this.memory.all().map(record => ({
      decisionId: record.id,
      question: record.question,
      answer: record.answer,
      evidence: record.evidence,
      createdAt: Date.now()
    }));
  }
}