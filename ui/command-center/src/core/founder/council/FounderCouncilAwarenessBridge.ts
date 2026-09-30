import type {
  FounderCouncilDecisionContext,
} from "./FounderCouncilDecisionContext";


export interface FounderCouncilAwarenessContext {

  content: string;

  source: "COUNCIL";

  timestamp: number;

}


export class FounderCouncilAwarenessBridge {


  project(
    insight: {
      summary: string;
      timestamp: number;
    },
  ):
    FounderCouncilAwarenessContext {


    if (!insight) {
      throw new Error(
        "FounderCouncilAwarenessBridge requires insight",
      );
    }


    return {

      content:
        insight.summary,


      source:
        "COUNCIL",


      timestamp:
        insight.timestamp,

    };

  }

}