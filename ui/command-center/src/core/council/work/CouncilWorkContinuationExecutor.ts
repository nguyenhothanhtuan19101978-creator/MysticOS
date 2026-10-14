import {
  queryBus,
} from "../../communication";

import {
  councilBicanhRealityInspectionInvocation,
} from "../../bicanh/consultation/reality/CouncilBicanhRealityInspectionInvocation";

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

        console.log(
          "=== INSPECT REALITY EXECUTOR START ===",
          JSON.stringify(
            {
              requester:
                continuation.request.requester,

              workId:
                continuation.request.workId,

              checkpoint:
                continuation.request.checkpoint,

              question:
                continuation.request.question,

              objective:
                continuation.request.objective,
            },
            null,
            2,
          ),
        );


        const inspection =
          await councilBicanhRealityInspectionInvocation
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


        console.log(
          "=== INSPECT REALITY INVOCATION RESULT ===",
          JSON.stringify(
            {
              capability:
                inspection.capability,

              available:
                inspection.available,

              report:
                inspection.report,
            },
            null,
            2,
          ),
        );


        console.log(
          "=== INSPECT REALITY EXECUTOR DECISION ===",
          JSON.stringify(
            {
              available:
                inspection.available,

              executed:
                inspection.available === true,

              hasReport:
                inspection.report !== null
                && inspection.report !== undefined,
            },
            null,
            2,
          ),
        );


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
                continuation.request.realityInspection
                ?? null,

              securityContext:
                continuation.request.securityContext,
            },
          });


        const diagnosticContext =
          decisionContext as {
            kind?: string;
            decisionReady?: boolean;
            assessment?: string;
            severity?: string;
            resource?: string;
            realityDiagnostics?: unknown;
          } | null;

        console.log(
          "=== DECISION CONTEXT EXECUTOR DIAGNOSTIC ===",
          JSON.stringify(
            {
              kind: diagnosticContext?.kind,
              decisionReady: diagnosticContext?.decisionReady,
              assessment: diagnosticContext?.assessment,
              severity: diagnosticContext?.severity,
              resource: diagnosticContext?.resource,
              realityDiagnostics:
                diagnosticContext?.realityDiagnostics,
              returnedNull:
                decisionContext === null
                || decisionContext === undefined,
            },
            null,
            2,
          ),
        );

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