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


    const evidenceRequired =
      acquisitionResult.need.needed;


    /*
     * Authority comes exclusively from the evaluated
     * Bí Cảnh evidence bundle.
     *
     * Caller-provided evidenceAvailable /
     * evidenceComplete values are contextual hints
     * used by evidence acquisition to determine
     * whether a new evidence request is needed.
     *
     * They must never self-authorize a Council decision.
     */
    const decisionReady =
      authority.authoritative
      &&
      authority.complete;


    return {

      evidenceRequired,

      acquisition:
        acquisitionResult,

      authority,

      decisionReady,

    };

  }

}


export const councilAutonomousEvidenceDecisionBridge =
  new CouncilAutonomousEvidenceDecisionBridge();