import {
  CouncilAutonomousEvidenceAcquisition,
} from "./CouncilAutonomousEvidenceAcquisition";


import type {
  CouncilAutonomousEvidenceAcquisitionInput,
  CouncilAutonomousEvidenceAcquisitionResult,
} from "./CouncilAutonomousEvidenceAcquisitionContract";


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

      evidenceAvailable:
        input.evidenceAvailable,

      evidenceComplete:
        input.evidenceComplete,

    };


    const result =
      await this.acquisition.acquire(
        acquisitionInput,
      );


    return {

      evidenceRequired:
        result.need.needed,


      acquisition:
        result,


      decisionReady:
        !result.need.needed
        ||
        result.acquired,

    };

  }

}


export const councilAutonomousEvidenceDecisionBridge =
  new CouncilAutonomousEvidenceDecisionBridge();