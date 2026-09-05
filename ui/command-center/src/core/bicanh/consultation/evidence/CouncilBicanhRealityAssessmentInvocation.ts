import {
  CouncilBicanhEvidenceBundleInvocation,
} from "./CouncilBicanhEvidenceBundleInvocation";


import {
  CouncilBicanhEvidenceFindingConsumer,
} from "./CouncilBicanhEvidenceFindingConsumer";


import type {
  CouncilBicanhEvidenceBundle,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";


import type {
  CouncilBicanhRealityDiagnostics,
} from "./CouncilBicanhRealityAssessmentContract";


import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";

import type {
  RealityInspectionReport,
} from "../../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";
export interface CouncilBicanhRealityAssessment {

  readonly kind:
    "COUNCIL_BICANH_REALITY_ASSESSMENT";

  readonly checkpoint:
    string;

  readonly assessment:
    "OBSERVED"
    | "PARTIAL"
    | "UNAVAILABLE";

  readonly severity:
    "INFO"
    | "WARNING"
    | "CRITICAL";

  readonly evidence: {

    readonly content:
      boolean;

    readonly runtime:
      boolean;

    readonly manifest:
      boolean;

    readonly file:
      boolean;

  };

  readonly diagnostics:
    CouncilBicanhRealityDiagnostics;

  readonly finding:
    string;

  readonly recommendation:
    string;

  readonly fileEvidenceContent:
    string | null;

  readonly capturedAt:
    string;

}


export interface CouncilBicanhRealityAssessmentRequest {

  readonly requester:
    string;

  readonly checkpoint:
    string;

  readonly resource?:
    string;

  readonly securityContext:
    SecurityContext;

  readonly evidenceBundle?:
    CouncilBicanhEvidenceBundle;
  readonly realityInspection?:
  RealityInspectionReport | null;
}


export class CouncilBicanhRealityAssessmentInvocation {

  private readonly bundle =
    new CouncilBicanhEvidenceBundleInvocation();

  private readonly findingConsumer =
    new CouncilBicanhEvidenceFindingConsumer();


  async invoke(
    request:
      CouncilBicanhRealityAssessmentRequest,
  ):
    Promise<CouncilBicanhRealityAssessment> {

    /*
     * Reuse an evidence bundle already acquired by Council.
     *
     * Only acquire here when this invocation is used
     * independently of Autonomous Evidence Work.
     *
     * When acquisition is required, the same request-scoped
     * SecurityContext MUST cross the evidence boundary.
     */
    const bundle =
      request.evidenceBundle ??
      await this.bundle.invoke({

        requester:
          request.requester,

        checkpoint:
          request.checkpoint,

        resource:
          request.resource,

        securityContext:
          request.securityContext,

      });


    console.log(
      "=== REALITY ASSESSMENT DEBUG: BUNDLE ===",
      JSON.stringify(
        {
          available:
            bundle.available,

          checkpoint:
            bundle.checkpoint,

          contentAvailable:
            bundle.content.available,

          runtimeAvailable:
            bundle.runtime.available,

          manifestComplete:
            bundle.manifest.complete,

          fileEvidenceAvailable:
            bundle.fileEvidence.available,

          manifest:
            bundle.manifest,

          runtime:
            {
              rendering:
                bundle.runtime.rendering,

              online:
                bundle.runtime.runtime.online,

              health:
                bundle.runtime.health,
            },
        },
        null,
        2,
      ),
    );


    const finding =
      this.findingConsumer.assess(
        bundle,
      );
    const inspectionPassed =
  request.realityInspection?.status === "PASS"
  &&
  request.realityInspection.observations.length > 0
  &&
  request.realityInspection.observations.every(
    observation =>
      observation.visible === true
      &&
      observation.mounted === true
      &&
      observation.responsive === true
      &&
      Array.isArray(observation.issues)
      &&
      observation.issues.length === 0,
  );

    console.log(
      "=== REALITY ASSESSMENT DEBUG: INSPECTION ===",
      JSON.stringify(
        {
          findingAssessment:
            finding.assessment,

          inspectionPresent:
            request.realityInspection !== null &&
            request.realityInspection !== undefined,

          inspectionStatus:
            request.realityInspection?.status,

          observationCount:
            request.realityInspection?.observations.length,

          inspectionPassed,

          observations:
            request.realityInspection?.observations,
        },
        null,
        2,
      ),
    );
const assessment =
  finding.assessment === "PARTIAL"
  &&
  inspectionPassed
    ? "OBSERVED"
    : finding.assessment;

const severity =
  assessment === "OBSERVED"
    ? "INFO"
    : finding.severity;

    const rendering =
      bundle.runtime.rendering.hasRenderableSurface;

    const online =
      bundle.runtime.runtime.online;

    const errors =
      bundle.runtime.health.errors;


    console.log(
      "=== REALITY ASSESSMENT DEBUG: FINDING ===",
      JSON.stringify(
        finding,
        null,
        2,
      ),
    );


    return {

      kind:
        "COUNCIL_BICANH_REALITY_ASSESSMENT",

      checkpoint:
        request.checkpoint,

     assessment,

      severity,

      evidence: {

        content:
          bundle.content.available === true,

        runtime:
          bundle.runtime.available === true,

        manifest:
          bundle.manifest.complete === true,

        file:
          bundle.fileEvidence.available === true,

      },

      diagnostics: {

        runtimeRendering:
          rendering,

        runtimeOnline:
          online,

        runtimeHealthErrors:
          errors,

        runtimeHealthWarnings:
          bundle.runtime.health.warnings,

      },

      finding:
        finding.finding,

      recommendation:
        finding.recommendation,

      fileEvidenceContent:
        finding.fileEvidenceContent,

      capturedAt:
        finding.capturedAt,

    };

  }

}
