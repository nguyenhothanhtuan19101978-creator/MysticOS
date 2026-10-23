import type {
  FounderCouncilAwarenessContext,
} from "./FounderCouncilAwarenessBridge";


export interface FounderCouncilAwarenessResult {

  content:
    string;

  source:
    "COUNCIL";

  timestamp:
    number;

}


export class FounderCouncilAwarenessIntegration {


  integrate(
    context:
      FounderCouncilAwarenessContext,
  ):
    FounderCouncilAwarenessResult {

    if (!context) {
      throw new Error(
        "FounderCouncilAwarenessIntegration requires context",
      );
    }

    return {

      content:
        context.content,

      source:
        "COUNCIL",

      timestamp:
        context.timestamp,

    };

  }

}