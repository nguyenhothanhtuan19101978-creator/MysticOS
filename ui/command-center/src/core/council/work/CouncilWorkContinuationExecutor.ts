import {
  queryBus,
} from "../../communication";

import {
  councilRealityInspectionInvocation,
} from "../../bicanh/consultation/reality/CouncilRealityInspectionInvocation";

import type {
  CouncilBicanhRealityInspectionResponse,
} from "../../bicanh/consultation/reality/CouncilBicanhRealityInspectionContract";

import type {
  CouncilWorkContinuation,
} from "./CouncilWorkContract";


export interface CouncilWorkContinuationExecution {

  readonly action:
  | "ACQUIRE-EVIDENCE"
  | "VERIFY-EVIDENCE-AUTHORITY"
  | "INSPECT-REALITY"
  | "COMPLETE-DECISION-CONTEXT";

  readonly executed:
    boolean;

  readonly realityInspection:
    CouncilBicanhRealityInspectionResponse
    | null;

  readonly realityInspectionReport:
    unknown
    | null;

  readonly evidenceWork:
    unknown
    | null;

  readonly decisionContext:
    unknown
    | null;
}


export class CouncilWorkContinuationExecutor {

  async execute(
    continuation:
      CouncilWorkContinuation,
  ):
    Promise<CouncilWorkContinuationExecution> {

    switch (
      continuation.action
    ) {

      case "ACQUIRE-EVIDENCE":
case "VERIFY-EVIDENCE-AUTHORITY": {

  const evidenceWork =
    await queryBus.executeAsync({
      name:
        "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK",

      payload: {
        requester:
          continuation.request.requester,

        workId:
          continuation.request.workId,

        objective:
          continuation.request.objective,

        checkpoint:
          continuation.request.checkpoint,

        question:
          continuation.request.question,

        resource:
          continuation.request.resource,

        securityContext:
          continuation.request.securityContext,
      },
    });
        return {

          action:
            continuation.action,

          executed:
            evidenceWork !== null
            && evidenceWork !== undefined,

          realityInspection:
            null,

          realityInspectionReport:
            null,

          evidenceWork,

          decisionContext:
            null,
        };
      }


      case "INSPECT-REALITY": {

        const inspection =
          await councilRealityInspectionInvocation
            .invoke({

              requester:
                continuation.request
                  .requester,

              workId:
                continuation.request
                  .workId,

              question:
                continuation.request
                  .question,

              securityContext:
                continuation.request
                  .securityContext,

            });


        return {

          action:
            continuation.action,

          executed:
            inspection.available === true,

          realityInspection:
            inspection,

          realityInspectionReport:
            inspection.report,

          evidenceWork:
            null,

          decisionContext:
            null,
        };
      }


     case "COMPLETE-DECISION-CONTEXT": {

  const decisionContext =
    await queryBus.executeAsync({
      name:
        "GET_BICANH_EVIDENCE_DECISION_CONTEXT",

      payload: {
        requester:
          continuation.request.requester,

        checkpoint:
          continuation.request.checkpoint,

        question:
          continuation.request.question,

        resource:
          continuation.request.resource,

        realityInspection:
           continuation.request.realityInspection ?? null,

        securityContext:
          continuation.request.securityContext,
        },
    });


        const executed =
          decisionContext !== null
          && decisionContext !== undefined
          && (
            decisionContext as {
              decisionReady?:
                boolean;
            }
          ).decisionReady === true;


        return {

          action:
            continuation.action,

          executed,

          realityInspection:
            null,

          realityInspectionReport:
            null,

          evidenceWork:
            null,

          decisionContext,
        };
      }


      default: {

        return {

          action:
            continuation.action,

          executed:
            false,

          realityInspection:
            null,

          realityInspectionReport:
            null,

          evidenceWork:
            null,

          decisionContext:
            null,
        };
      }

    }

  }

}


export const councilWorkContinuationExecutor =
  new CouncilWorkContinuationExecutor();
