import type {
  CouncilBicanhEvidenceBundle,
} from "../../../bicanh/evidence/bundle/CouncilBicanhEvidenceBundleContract";

export interface CouncilBicanhEvidenceBundleReview {
  readonly kind:
    "COUNCIL_BICANH_EVIDENCE_BUNDLE_REVIEW";

  readonly checkpoint: string;

  readonly accepted: boolean;

  readonly available: boolean;

  readonly contentAvailable: boolean;

  readonly runtimeAvailable: boolean;

  readonly manifestComplete: boolean;

  readonly reviewedAt: string;

  readonly summary: string;
}

export class CouncilBicanhEvidenceBundleConsumer {
  consume(
    bundle: CouncilBicanhEvidenceBundle,
  ): CouncilBicanhEvidenceBundleReview {
    const contentAvailable =
      bundle.content.available === true;

    const runtimeAvailable =
  bundle.runtime.rendering !== undefined &&
  bundle.runtime.health !== undefined;

    const manifestComplete =
      bundle.manifest.complete === true;

    const accepted =
      bundle.available === true &&
      contentAvailable &&
      runtimeAvailable &&
      manifestComplete;


      console.log(
  "COUNCIL BUNDLE REVIEW DEBUG",
  {
    bundleAvailable: bundle.available,
    contentAvailable,
    runtimeAvailable,
    manifestComplete,
    manifest: bundle.manifest,
    runtime: bundle.runtime,
  },
);

    return {
      kind:
       "COUNCIL_BICANH_EVIDENCE_BUNDLE_REVIEW",

      checkpoint:
        bundle.checkpoint,

      accepted,

      available:
        bundle.available,

      contentAvailable,

      runtimeAvailable,

      manifestComplete,

      reviewedAt:
        new Date().toISOString(),

      summary:
        accepted
          ? "Council received a complete evidence bundle from Bí Cảnh"
          : "Council received an incomplete evidence bundle from Bí Cảnh",
    };
  }
}