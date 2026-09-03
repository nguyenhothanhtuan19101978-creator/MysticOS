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
}



export class CouncilWorkContinuationExecutor {


  execute(
    continuation:
      CouncilWorkContinuation,
  ):
    CouncilWorkContinuationExecution {


    switch (
      continuation.action
    ) {


      case "INSPECT-REALITY": {

        const inspection =
          councilRealityInspectionInvocation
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

            });


        return {

          action:
            continuation.action,


          executed:
            inspection.available === true,


          realityInspection:
            inspection,


          realityInspectionReport:
            inspection.report
            ??
            inspection.inspection
            ??
            inspection.realityInspection
            ??
            null,

        };

      }



      case "ACQUIRE-EVIDENCE": {

        return {

          action:
            continuation.action,


          executed:
            false,


          realityInspection:
            null,


          realityInspectionReport:
            null,

        };

      }



      case "COMPLETE-DECISION-CONTEXT": {

        return {

          action:
            continuation.action,


          executed:
            false,


          realityInspection:
            null,


          realityInspectionReport:
            null,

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

        };

      }

    }

  }

}



export const councilWorkContinuationExecutor =
  new CouncilWorkContinuationExecutor();