import type {
  CouncilBicanhEvidenceBundle,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";


import type {
  CouncilBicanhEvidenceFinding,
} from "./CouncilBicanhEvidenceFindingContract";


export class CouncilBicanhEvidenceFindingConsumer {


  assess(
    bundle: CouncilBicanhEvidenceBundle,
  ): CouncilBicanhEvidenceFinding {


    const contentAvailable =
      bundle.content.available === true;


    const runtimeAvailable =
      bundle.runtime.available === true;


    const manifestComplete =
      bundle.manifest.complete === true;

      const fileEvidenceContent =
  bundle.fileEvidence.available === true &&
  bundle.fileEvidence.evidence !== null
    ? bundle.fileEvidence.evidence.content
    : null;


    const rendering =
      bundle.runtime.rendering
        .hasRenderableSurface;


    const online =
      bundle.runtime.runtime.online;


    const errors =
      bundle.runtime.health.errors;


    let assessment:
      CouncilBicanhEvidenceFinding["assessment"];


    let severity:
      CouncilBicanhEvidenceFinding["severity"];


    let finding: string;


    let recommendation: string;



    if (
      contentAvailable &&
      runtimeAvailable &&
      manifestComplete &&
      rendering &&
      online &&
      errors.length === 0
    ) {

      assessment = "OBSERVED";
      severity = "INFO";


      finding =
        "Bí Cảnh Reality evidence is complete and runtime surface is observable.";


      recommendation =
        "Proceed with Council Reality assessment.";

    }

    else if (
      contentAvailable ||
      runtimeAvailable
    ) {

      assessment = "PARTIAL";
      severity = "WARNING";


      finding =
        "Evidence exists but Reality state is incomplete.";


      recommendation =
        "Inspect missing runtime or health signals.";

    }

    else {

      assessment = "UNAVAILABLE";
      severity = "CRITICAL";


      finding =
        "Council cannot observe Bí Cảnh Reality.";


      recommendation =
        "Restore Evidence Capture.";

    }



    return {

      kind:
        "COUNCIL_BICANH_EVIDENCE_FINDING",


      checkpoint:
        bundle.checkpoint,


      assessment,


      severity,


      evidenceAvailable:
        bundle.available,


      contentAvailable,

      fileEvidenceContent,


      runtimeAvailable,


      manifestComplete,

      


      runtimeSource:
        bundle.runtime.source.url,


      runtimeRendering:
        rendering,


      runtimeOnline:
        online,


      runtimeHealthErrors:
        errors,


      runtimeHealthWarnings:
        bundle.runtime.health.warnings,


      capturedAt:
        bundle.capturedAt,


      finding,


      recommendation,

    };

  }

}
export {
  CouncilBicanhEvidenceFindingConsumer
    as DefaultCouncilBicanhEvidenceFindingConsumer,
};