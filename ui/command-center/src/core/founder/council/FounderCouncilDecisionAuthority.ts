import type {
  FounderCouncilDecisionContext,
} from "./FounderCouncilDecisionContext";


export interface FounderCouncilDecisionAuthority {

  readonly question:
    string;

  readonly decision:
    string;

  readonly authority:
    "COUNCIL";

  readonly provenance:
    "FOUNDER_COUNCIL";

  readonly timestamp:
    number;

}



export class FounderCouncilDecisionAuthorityResolver {


  resolve(
    context:
      FounderCouncilDecisionContext,
  ):
    FounderCouncilDecisionAuthority {


    if (!context) {
      throw new Error(
        "FounderCouncilDecisionAuthorityResolver requires context",
      );
    }


    if (
      context.source !== "COUNCIL"
    ) {
      throw new Error(
        "FounderCouncilDecisionAuthorityResolver requires COUNCIL source",
      );
    }


    return {

      question:
        context.question,

      decision:
        context.decision,

      authority:
        "COUNCIL",

      provenance:
        "FOUNDER_COUNCIL",

      timestamp:
        context.timestamp,

    };

  }

}