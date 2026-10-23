import {
  FounderCouncilRuntime,
} from "./FounderCouncilRuntime";

import type {
  FounderCouncilDecisionContext,
} from "./FounderCouncilDecisionContext";


export interface FounderCouncilContextRequest {

  readonly question?: string;

}


export class FounderCouncilContextInvocation {


  private readonly runtime:
  FounderCouncilRuntime;


constructor(
  runtime:
    FounderCouncilRuntime,
) {
  this.runtime =
    runtime;
}



  invoke(
    request:
      FounderCouncilContextRequest = {},
  ):
    FounderCouncilDecisionContext[] {


    if (!request) {
      throw new Error(
        "FounderCouncilContextInvocation requires request",
      );
    }


    if (
      request.question &&
      request.question.trim()
    ) {

      return this.runtime.decisionContext(
        request.question.trim(),
      );

    }


    return this.runtime.current().all()
      .map(record =>
        ({
          question:
            record.question,

          decision:
            record.answer,

          source:
            "COUNCIL",

          timestamp:
            Date.now(),
        })
      );

  }

}