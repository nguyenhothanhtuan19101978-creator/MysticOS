import type {
  FounderCouncilDecisionContext,
} from "./FounderCouncilDecisionContext";


export interface FounderCouncilAwarenessResult {

  content: string;

  source: "COUNCIL";

  timestamp: number;

}


export class FounderCouncilAwarenessIntegration {


  integrate(
    context:
      FounderCouncilDecisionContext,
  ):
    FounderCouncilAwarenessResult {


    if (!context) {
      throw new Error(
        "FounderCouncilAwarenessIntegration requires context",
      );
    }


    return {

      content:
        context.decision,

      source:
        "COUNCIL",

      timestamp:
        context.timestamp,

    };

  }

}