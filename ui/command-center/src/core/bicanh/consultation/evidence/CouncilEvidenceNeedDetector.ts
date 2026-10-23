import type {
  CouncilEvidenceNeed,
} from "./CouncilEvidenceNeedContract";


export interface CouncilEvidenceNeedDetectorInput {

  readonly checkpoint:
    string;

  readonly workId:
    string;

  readonly objective:
    string;

  readonly question:
    string;

  readonly evidenceAvailable:
    boolean;

  readonly evidenceComplete:
    boolean;

}


export class CouncilEvidenceNeedDetector {

  detect(
    input:
      CouncilEvidenceNeedDetectorInput,
  ):
    CouncilEvidenceNeed {

    const needed =
      !input.evidenceAvailable ||
      !input.evidenceComplete;


    let reason:
      string;

    if (
      input.evidenceAvailable &&
      input.evidenceComplete
    ) {

      reason =
        "Evidence is available and complete.";

    } else if (
      input.evidenceAvailable
    ) {

      reason =
        "Evidence is available but incomplete.";

    } else {

      reason =
        "Evidence is unavailable.";

    }


    return {

      needed,

      reason,

      checkpoint:
        input.checkpoint,

      workId:
        input.workId,

      objective:
        input.objective,

      question:
        input.question,

    };

  }

}


export const councilEvidenceNeedDetector =
  new CouncilEvidenceNeedDetector();
