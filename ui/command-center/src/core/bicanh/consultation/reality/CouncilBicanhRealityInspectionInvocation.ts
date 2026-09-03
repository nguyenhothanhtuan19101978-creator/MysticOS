import {
  LiveBrowserRealityInspectionRuntime,
} from "../../../ui/mystic-eyes/reality-inspection/runtime/LiveBrowserRealityInspectionRuntime";


import type {
  CouncilBicanhRealityInspectionRequest,
  CouncilBicanhRealityInspectionResponse,
} from "./CouncilBicanhRealityInspectionContract";


import type {
  RealityInspectionReport,
} from "../../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";


import {
  securityEnforcementChain,
} from "../../../security/enforcement/SecurityEnforcementChain";


export class CouncilBicanhRealityInspectionInvocation {

  private readonly runtime =
    new LiveBrowserRealityInspectionRuntime();


  invoke(
    request:
      CouncilBicanhRealityInspectionRequest,
  ):
    CouncilBicanhRealityInspectionResponse {


    const security =
      securityEnforcementChain.enforce({

        context:
          request.securityContext,

        capability:
          "EVIDENCE_READ",

        resource:
          "bicanh.reality-inspection",

      });


    if (
      !security.allowed
    ) {

      return {

        capability:
          "INSPECT-REALITY",

        available:
          false,

        capturedAt:
          new Date().toISOString(),

        report:
          null,

      };

    }


    try {

      const report =
        this.runtime.inspect() as RealityInspectionReport;


      return {

        capability:
          "INSPECT-REALITY",

        available:
          true,

        capturedAt:
          new Date().toISOString(),

        report,

      };

    } catch {

      return {

        capability:
          "INSPECT-REALITY",

        available:
          false,

        capturedAt:
          new Date().toISOString(),

        report:
          null,

      };

    }

  }

}


export const councilBicanhRealityInspectionInvocation =
  new CouncilBicanhRealityInspectionInvocation();
