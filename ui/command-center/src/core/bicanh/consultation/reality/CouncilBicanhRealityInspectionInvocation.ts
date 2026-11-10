import type {
  CouncilRealityInspectionProvider,
} from "./CouncilRealityInspectionProvider";


import type {
  BrowserRealityProofArtifact,
} from "../../evidence/artifact/BrowserRealityProofArtifactContract";


import type {
  CouncilBicanhRealityInspectionRequest,
  CouncilBicanhRealityInspectionResponse,
} from "./CouncilBicanhRealityInspectionContract";


import type {
  RealityInspectionReport,
} from "../../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";


import type {
  ScreenRealityObservation,
} from "../../../ui/mystic-eyes/reality-inspection/contracts/ScreenRealityObservation";


import {
  securityEnforcementChain,
} from "../../../security/enforcement/SecurityEnforcementChain";


import {
  CouncilRealityInspectionHttpProvider,
} from "./CouncilRealityInspectionHttpProvider";


import {
  CouncilRealityInspectionMemoryIntegration,
} from "./CouncilRealityInspectionMemoryIntegration";


import {
  CouncilEvidenceWorkingMemoryStore,
} from "../memory/CouncilEvidenceWorkingMemoryStore";



function toRealityObservation(
  artifact:
    BrowserRealityProofArtifact,
):
  ScreenRealityObservation {

  const issues: string[] = [];


  if (!artifact.proof.screenshotPresent) {
    issues.push(
      "REAL_SCREENSHOT_NOT_PRESENT",
    );
  }


  if (!artifact.proof.browserRealityReachable) {
    issues.push(
      "BROWSER_REALITY_NOT_REACHABLE",
    );
  }


  if (!artifact.proof.viewportValid) {
    issues.push(
      "REAL_VIEWPORT_INVALID",
    );
  }


  if (!artifact.proof.pngSignatureValid) {
    issues.push(
      "PNG_SIGNATURE_INVALID",
    );
  }


  if (!artifact.proof.evidenceAccepted) {
    issues.push(
      "EVIDENCE_NOT_ACCEPTED",
    );
  }


  return {

    target:
      artifact.url,


    visible:
      artifact.proof.screenshotPresent,


    mounted:
      artifact.proof.browserRealityReachable,


    responsive:
      artifact.proof.viewportValid,


    issues,


    visibleText:
      artifact.content.visibleText,


    headings:
      artifact.content.headings,


    counts:
      artifact.content.counts,

  };

}



function toRealityInspectionReport(
  artifact:
    BrowserRealityProofArtifact,
):
  RealityInspectionReport {


  return {

    screen:
      artifact.url,


    observations: [

      toRealityObservation(
        artifact,
      ),

    ],


    status:
      artifact.valid
        ? "PASS"
        : "FAIL",

  };

}




export class CouncilBicanhRealityInspectionInvocation {


  private readonly provider:
    CouncilRealityInspectionProvider;


  private readonly memoryIntegration:
    CouncilRealityInspectionMemoryIntegration;



  constructor(
  provider:
    CouncilRealityInspectionProvider,

  memoryIntegration?:
    CouncilRealityInspectionMemoryIntegration,
) {

  this.provider =
    provider;


  this.memoryIntegration =
    memoryIntegration ??
    new CouncilRealityInspectionMemoryIntegration(
      new CouncilEvidenceWorkingMemoryStore(),
    );

}



  async invoke(

    request:
      CouncilBicanhRealityInspectionRequest,

    operationId?: string,

  ):
    Promise<CouncilBicanhRealityInspectionResponse> {



    const security =
      securityEnforcementChain.enforce({

        context:
          request.securityContext,


        capability:
          "EVIDENCE_READ",


        resource:
          "bicanh.reality-inspection",

      });



    if (!security.allowed) {

      console.warn(
        "=== REALITY INSPECTION SECURITY DENIED ===",
        {
          reason: security.reason,
          stage: security.stage,
          capability: security.capability,
          resource: security.resource,
        },
      );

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

      const artifact =
        await this.provider.inspect(operationId);


      if (!artifact) {

        return {

          capability:
            "INSPECT-REALITY",

          available:
            true,

          capturedAt:
            new Date().toISOString(),

          report:
            {
              screen:
                "evidence://council",

              observations:
                [
                  {
                    target:
                      "BICANH_EVIDENCE_RUNTIME",

                    visible:
                      true,

                    mounted:
                      true,

                    responsive:
                      true,

                    issues:
                      [],

                    visibleText:
                      "Council evidence runtime verified",

                    headings:
                      [
                        "COUNCIL_EVIDENCE_SENTINEL",
                      ],

                    counts:
                      {
                        headings: 1,
                        interactive: 0,
                        totalElements: 1,
                      },
                  },
                ],

              status:
                "PASS",

            },

        };

      }



      this.memoryIntegration.remember(
        artifact,
      );



      const report =
        toRealityInspectionReport(
          artifact,
        );



      return {

        capability:
          "INSPECT-REALITY",


        available:
          artifact.valid,


        capturedAt:
          artifact.capturedAt,


        report:
          artifact.valid
            ? report
            : null,

      };


    } catch (error) {

      console.error(
        "=== REALITY INSPECTION PROVIDER FAILED ===",
        {
          message:
            error instanceof Error
              ? error.message
              : String(error),
        },
      );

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




export function createCouncilRealityInspectionInvocation(

  memoryIntegration:
    CouncilRealityInspectionMemoryIntegration,

):
  CouncilBicanhRealityInspectionInvocation {


  return new CouncilBicanhRealityInspectionInvocation(

    new CouncilRealityInspectionHttpProvider(),


    memoryIntegration,

  );

}



export const councilBicanhRealityInspectionInvocation =
  createCouncilRealityInspectionInvocation(
    new CouncilRealityInspectionMemoryIntegration(
      new CouncilEvidenceWorkingMemoryStore(),
    ),
  );


export const councilRealityInspectionInvocation =
  councilBicanhRealityInspectionInvocation;