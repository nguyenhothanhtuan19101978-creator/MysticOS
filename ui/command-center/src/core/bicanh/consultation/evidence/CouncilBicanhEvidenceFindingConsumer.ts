import type {
  CouncilBicanhEvidenceBundle,
} from "../../../bicanh/evidence/bundle/CouncilBicanhEvidenceBundleContract";

import type {
  CouncilBicanhEvidenceFinding,
  CouncilBicanhEvidenceFindingConsumer,
} from "./CouncilBicanhEvidenceFindingContract";


export class DefaultCouncilBicanhEvidenceFindingConsumer
  implements CouncilBicanhEvidenceFindingConsumer
{
  assess(
    bundle: CouncilBicanhEvidenceBundle,
  ): CouncilBicanhEvidenceFinding {

    const contentAvailable =
      bundle.content?.available === true;

    const runtimeAvailable =
      bundle.runtime?.available === true;

    const manifestComplete =
      bundle.manifest.complete === true;

    const evidenceAvailable =
      bundle.available === true;


    const runtimeSnapshot =
      bundle.runtime;


    const runtimeSource =
      runtimeSnapshot?.source;


    const runtimeRendering =
      runtimeSnapshot?.rendering;


    const runtimeHealth =
      runtimeSnapshot?.health;


    const renderingAvailable =
      runtimeRendering?.hasRenderableSurface === true;


    const runtimeOnline =
      runtimeSnapshot?.runtime?.online === true;


    const healthErrors =
      runtimeHealth?.errors ?? [];


    const healthWarnings =
      runtimeHealth?.warnings ?? [];


    let assessment:
      CouncilBicanhEvidenceFinding["assessment"];


    let severity:
      CouncilBicanhEvidenceFinding["severity"];


    let finding: string;


    let recommendation: string;


    if (
      evidenceAvailable &&
      contentAvailable &&
      runtimeAvailable &&
      manifestComplete &&
      runtimeSnapshot &&
      renderingAvailable &&
      runtimeOnline &&
      healthErrors.length === 0
    ) {
      assessment = "OBSERVED";

      severity = "INFO";

      finding =
        "Council has received a complete live Evidence Bundle from Bí Cảnh. The browser runtime is online and exposes a renderable Reality surface.";

      recommendation =
        "Proceed to direct Reality assessment using the captured content and runtime evidence.";

    } else if (
      contentAvailable ||
      runtimeAvailable ||
      runtimeSnapshot
    ) {
      assessment = "PARTIAL";

      severity = "WARNING";

      finding =
        "Council has received live Evidence from Bí Cảnh, but the evidence does not establish a fully healthy and renderable Reality surface.";

      recommendation =
        "Inspect the runtime, rendering, and health evidence before making Reality modification decisions.";

    } else {

      assessment = "UNAVAILABLE";

      severity = "CRITICAL";

      finding =
        "Council cannot establish the live Bí Cảnh Reality from the supplied Evidence Bundle.";

      recommendation =
        "Restore live Evidence capture before making Reality or UI decisions.";
    }


    return {

      kind:
        "COUNCIL_BICANH_EVIDENCE_FINDING",


      checkpoint:
        bundle.checkpoint,


      assessment,


      severity,


      evidenceAvailable,


      contentAvailable,


      runtimeAvailable,


      manifestComplete,


      runtimeSource:
        runtimeSource?.url ?? "UNAVAILABLE",


      runtimeRendering:
        renderingAvailable,


      runtimeOnline,


      runtimeHealthErrors:
        healthErrors,


      runtimeHealthWarnings:
        healthWarnings,


      capturedAt:
        bundle.capturedAt,


      finding,


      recommendation,
    };
  }
}