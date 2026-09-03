import {
  CouncilAutonomousEvidenceAcquisition,
} from "./CouncilAutonomousEvidenceAcquisition";


import {
  councilEvidenceAuthorityEvaluator,
} from "./CouncilEvidenceAuthorityEvaluator";


import type {
  CouncilAutonomousEvidenceAcquisitionInput,
  CouncilAutonomousEvidenceAcquisitionResult,
} from "./CouncilAutonomousEvidenceAcquisitionContract";


import type {
  CouncilEvidenceAuthorityEvaluation,
} from "./CouncilEvidenceAuthorityEvaluatorContract";


import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";


export interface CouncilAutonomousEvidenceDecisionBridgeInput {

  readonly checkpoint:
    string;

  readonly workId:
    string;

  readonly objective:
    string;

  readonly question:
    string;

  readonly requester:
    string;

  readonly resource?:
    string;

  readonly securityContext:
    SecurityContext;

  readonly evidenceAvailable?:
    boolean;

  readonly evidenceComplete?:
    boolean;

}


export interface CouncilAutonomousEvidenceDecisionBridgeResult {

  readonly evidenceRequired:
    boolean;

  readonly acquisition:
    CouncilAutonomousEvidenceAcquisitionResult;

  readonly authority:
    CouncilEvidenceAuthorityEvaluation;

  readonly decisionReady:
    boolean;

}


export class CouncilAutonomousEvidenceDecisionBridge {


  private readonly acquisition =
    new CouncilAutonomousEvidenceAcquisition();


  async evaluate(
    input:
      CouncilAutonomousEvidenceDecisionBridgeInput,
  ):
    Promise<CouncilAutonomousEvidenceDecisionBridgeResult> {


    const acquisitionInput:
      CouncilAutonomousEvidenceAcquisitionInput =
    {

      requester:
        input.requester,

      checkpoint:
        input.checkpoint,

      workId:
        input.workId,

      objective:
        input.objective,

      question:
        input.question,

      resource:
        input.resource,

      securityContext:
        input.securityContext,

      evidenceAvailable:
        input.evidenceAvailable,

      evidenceComplete:
        input.evidenceComplete,

    };


    const acquisitionResult =
      await this.acquisition.acquire(
        acquisitionInput,
      );


    /*
     * Authority must be evaluated from the actual
     * evidence bundle returned by Bí Cảnh.
     *
     * Council must never infer authority merely
     * from the fact that acquisition completed.
     */
    const authority =
      councilEvidenceAuthorityEvaluator.evaluate(
        acquisitionResult.bundle,
      );


    /*
     * If Council already possessed authoritative
     * evidence, acquisition intentionally returns
     * no bundle because no new request was required.
     *
     * In that case the input state is authoritative
     * and complete by contract.
     */
    const existingEvidenceAuthoritative =
      input.evidenceAvailable === true
      &&
      input.evidenceComplete === true;


    const effectiveAuthoritative =
      authority.authoritative
      ||
      existingEvidenceAuthoritative;


    const effectiveComplete =
      authority.complete
      ||
      existingEvidenceAuthoritative;


    const evidenceRequired =
      acquisitionResult.need.needed;


    /*
     * A decision may proceed only when authoritative
     * and complete evidence exists.
     */
    const decisionReady =
      effectiveAuthoritative
      &&
      effectiveComplete;


    return {

      evidenceRequired,

      acquisition:
        acquisitionResult,

      authority:
        effectiveAuthoritative
          && effectiveComplete
          && !authority.authoritative
          ? {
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
                  "COUNCIL_EXISTING_AUTHORITATIVE_EVIDENCE",
                ],

            }
          : authority,

      decisionReady,

    };

  }

}


export const councilAutonomousEvidenceDecisionBridge =
  new CouncilAutonomousEvidenceDecisionBridge();