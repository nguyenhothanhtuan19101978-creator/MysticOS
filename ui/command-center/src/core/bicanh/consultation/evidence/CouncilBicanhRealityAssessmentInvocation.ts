import {
  CouncilBicanhEvidenceBundleInvocation,
} from "./CouncilBicanhEvidenceBundleInvocation";


import {
  CouncilBicanhEvidenceFindingConsumer,
} from "./CouncilBicanhEvidenceFindingConsumer";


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


  readonly finding:
    string;

  readonly recommendation:
    string;

  readonly fileEvidenceContent:
    string | null;

  readonly capturedAt:
    string;

}


export class CouncilBicanhRealityAssessmentInvocation {

  private readonly bundle =
    new CouncilBicanhEvidenceBundleInvocation();


  private readonly findingConsumer =
    new CouncilBicanhEvidenceFindingConsumer();


  async invoke(
    request: {
      requester: string;
      checkpoint: string;
      resource?: string;
    },
  ):
    Promise<CouncilBicanhRealityAssessment> {


    const bundle =
      await this.bundle.invoke(
        request,
      );

    console.log(
  "=== REALITY ASSESSMENT DEBUG: BUNDLE ===",
  JSON.stringify(
    {
      available: bundle.available,
      checkpoint: bundle.checkpoint,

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

      assessment:
        finding.assessment,

      severity:
        finding.severity,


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