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

export class CouncilBicanhRealityInspectionInvocation {

  private readonly runtime =
    new LiveBrowserRealityInspectionRuntime();

  invoke(
    request:
      CouncilBicanhRealityInspectionRequest,
  ):
    CouncilBicanhRealityInspectionResponse {

    void request;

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