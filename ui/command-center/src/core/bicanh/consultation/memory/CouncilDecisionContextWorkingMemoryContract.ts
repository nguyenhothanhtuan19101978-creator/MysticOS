import type {
  CouncilBicanhEvidenceDecisionContext,
} from "../evidence/CouncilBicanhEvidenceDecisionContextContract";


export interface CouncilDecisionContextWorkingMemoryEntry {

  readonly kind:
    "COUNCIL_DECISION_CONTEXT_WORKING_MEMORY";

  readonly requester:
    string;

  readonly workId:
    string;

  readonly objective:
    string;

  readonly checkpoint:
    string;

  readonly question:
    string;

  readonly assessment:
    CouncilBicanhEvidenceDecisionContext["assessment"];

  readonly severity:
    CouncilBicanhEvidenceDecisionContext["severity"];

  readonly decisionReady:
    boolean;

  readonly context:
    CouncilBicanhEvidenceDecisionContext;

  readonly rememberedAt:
    string;

}


export interface CouncilDecisionContextWorkingMemory {

  remember(
    entry:
      CouncilDecisionContextWorkingMemoryEntry,
  ): void;


  recall(
    checkpoint?:
      string,
  ):
    readonly CouncilDecisionContextWorkingMemoryEntry[];


  size(): number;


  clear(): void;

}
