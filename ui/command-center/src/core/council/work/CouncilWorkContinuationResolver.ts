import type {
  CouncilDailyWorkNextItem,
  CouncilDailyWorkRequest,
} from "../../bicanh/consultation/daily/CouncilDailyWorkContract";

import type {
  CouncilWorkContinuation,
} from "./CouncilWorkContract";


export class CouncilWorkContinuationResolver {


  resolve(
    sourceRequest:
      CouncilDailyWorkRequest,

    nextWork:
      CouncilDailyWorkNextItem,
  ):
    CouncilWorkContinuation | null {


    const action =
      this.resolveAction(
        nextWork.id,
      );


    if (action === null) {
      return null;
    }


    const continuationWorkId =
      `${sourceRequest.workId}/${action.toLowerCase()}`;


    const request:
      CouncilDailyWorkRequest = {

      requester:
        sourceRequest.requester,

      workId:
        continuationWorkId,

      objective:
        this.objectiveFor(
          action,
        ),

      question:
        this.questionFor(
          action,
          sourceRequest,
          nextWork,
        ),

      checkpoint:
        sourceRequest.checkpoint,

      resource:
  sourceRequest.resource,
      realityInspection:
  sourceRequest.realityInspection ?? null,
securityContext:
  sourceRequest.securityContext,
    };


    return {

      sourceWorkId:
        sourceRequest.workId,

      sourceNextWorkId:
        nextWork.id,

      action,

      request,

    };

  }


  private resolveAction(
    id:
      string,
  ):
    CouncilWorkContinuation["action"] | null {


    if (
      id.endsWith(
        ":ACQUIRE-EVIDENCE",
      )
    ) {
      return "ACQUIRE-EVIDENCE";
    }
    if (
  id.endsWith(
    ":VERIFY-EVIDENCE-AUTHORITY",
  )
) {
  return "VERIFY-EVIDENCE-AUTHORITY";
}

    if (
      id.endsWith(
        ":INSPECT-REALITY",
      )
    ) {
      return "INSPECT-REALITY";
    }


    if (
      id.endsWith(
        ":COMPLETE-DECISION-CONTEXT",
      )
    ) {
      return "COMPLETE-DECISION-CONTEXT";
    }


    return null;

  }


  private objectiveFor(
    action:
      CouncilWorkContinuation["action"],
  ):
    string {


    switch (action) {

      case "ACQUIRE-EVIDENCE":
        return (
          "Acquire authoritative evidence required for Council work."
        );
      case "VERIFY-EVIDENCE-AUTHORITY":
  return (
    "Verify the authority and completeness of the evidence required for Council work."
  );
      case "INSPECT-REALITY":
        return (
          "Inspect the incomplete Reality state identified by Council Work."
        );

      case "COMPLETE-DECISION-CONTEXT":
        return (
          "Complete the canonical decision context required for Council work."
        );

    }

  }


  private questionFor(
    action:
      CouncilWorkContinuation["action"],

    sourceRequest:
      CouncilDailyWorkRequest,

    nextWork:
      CouncilDailyWorkNextItem,
  ):
    string {


    switch (action) {

      case "ACQUIRE-EVIDENCE":
        return (
          `Acquire authoritative evidence required to answer the Council question: ${sourceRequest.question}`
        );
      case "VERIFY-EVIDENCE-AUTHORITY":
  return (
    `Verify authoritative evidence required to answer the Council question: ${sourceRequest.question}`
  );
      case "INSPECT-REALITY":
        return (
          `Inspect the incomplete Reality state identified by "${nextWork.title}" for the Council question: ${sourceRequest.question}`
        );
      
      case "COMPLETE-DECISION-CONTEXT":
        return (
          `Complete the canonical decision context required for the Council question: ${sourceRequest.question}`
        );

    }

  }

}


export const councilWorkContinuationResolver =
  new CouncilWorkContinuationResolver();
