import type {
  CouncilBicanhEvidenceBundle,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";


import type {
  CouncilEvidenceAuthorityEvaluation,
  CouncilEvidenceAuthorityEvaluatorContract,
} from "./CouncilEvidenceAuthorityEvaluatorContract";


export class CouncilEvidenceAuthorityEvaluator
  implements CouncilEvidenceAuthorityEvaluatorContract {


  evaluate(
    bundle:
      CouncilBicanhEvidenceBundle | null,
  ):
    CouncilEvidenceAuthorityEvaluation {


    /*
     * =========================================================
     * NO BUNDLE
     * =========================================================
     */

    if (bundle === null) {

      return {

        state:
          "UNAVAILABLE",

        authoritative:
          false,

        complete:
          false,

        available:
          false,

        reasons:
          [
            "BICANH_EVIDENCE_BUNDLE_MISSING",
          ],

      };

    }


    /*
     * =========================================================
     * CANONICAL AVAILABILITY
     * =========================================================
     */

    const available =
      bundle.available === true;


    const contentAvailable =
      bundle.content.available === true;


    const runtimeAvailable =
      bundle.runtime.available === true;


    const fileEvidenceAvailable =
      bundle.fileEvidence.available === true;


    const manifestComplete =
      bundle.manifest.complete === true;


    /*
     * =========================================================
     * COMPLETE AUTHORITATIVE SUBSTRATE
     * =========================================================
     */

    const complete =
      available
      &&
      contentAvailable
      &&
      runtimeAvailable
      &&
      fileEvidenceAvailable
      &&
      manifestComplete;


    /*
     * =========================================================
     * BUNDLE UNAVAILABLE
     * =========================================================
     */

    if (!available) {

      return {

        state:
          "UNAVAILABLE",

        authoritative:
          false,

        complete:
          false,

        available:
          false,

        reasons:
          [
            "BICANH_EVIDENCE_BUNDLE_UNAVAILABLE",
          ],

      };

    }


    /*
     * =========================================================
     * BUNDLE AVAILABLE BUT INCOMPLETE
     * =========================================================
     */

    if (!complete) {

      const reasons:
        string[] =
        [];


      if (!contentAvailable) {

        reasons.push(
          "BICANH_CONTENT_UNAVAILABLE",
        );

      }


      if (!runtimeAvailable) {

        reasons.push(
          "BICANH_RUNTIME_UNAVAILABLE",
        );

      }


      if (!fileEvidenceAvailable) {

        reasons.push(
          "BICANH_FILE_EVIDENCE_UNAVAILABLE",
        );

      }


      if (!manifestComplete) {

        reasons.push(
          "BICANH_EVIDENCE_MANIFEST_INCOMPLETE",
        );

      }


      return {

        state:
          "INCOMPLETE",

        authoritative:
          false,

        complete:
          false,

        available:
          true,

        reasons,

      };

    }


    /*
     * =========================================================
     * AUTHORITATIVE
     * =========================================================
     *
     * Bí Cảnh is authoritative only when the complete
     * evidence substrate has been returned.
     *
     * Content alone is insufficient.
     * Runtime alone is insufficient.
     * File evidence alone is insufficient.
     *
     * The complete canonical bundle is required.
     * =========================================================
     */

    return {

      state:
        "AUTHORITATIVE",

      authoritative:
        true,

      complete:
        true,

      available:
        true,

      reasons:
        [
          "BICANH_EVIDENCE_AUTHORITATIVE",
        ],

    };

  }

}


export const councilEvidenceAuthorityEvaluator =
  new CouncilEvidenceAuthorityEvaluator();