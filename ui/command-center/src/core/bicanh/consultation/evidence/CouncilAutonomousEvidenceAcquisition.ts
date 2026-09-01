import {
  CouncilEvidenceNeedDetector,
} from "./CouncilEvidenceNeedDetector";

import {
  CouncilEvidenceRequestPlanner,
} from "./CouncilEvidenceRequestPlanner";

import {
  CouncilEvidenceRequestInvocation,
} from "./CouncilEvidenceRequestInvocation";

import type {
  CouncilEvidenceNeed,
} from "./CouncilEvidenceNeedContract";

import type {
  CouncilEvidenceRequest,
} from "./CouncilEvidenceRequestContract";

import type {
  CouncilEvidenceResponse,
} from "./CouncilEvidenceResponseContract";

import type {
  CouncilAutonomousEvidenceAcquisitionInput,
  CouncilAutonomousEvidenceAcquisitionResult,
} from "./CouncilAutonomousEvidenceAcquisitionContract";


export class CouncilAutonomousEvidenceAcquisition {

  private readonly needDetector =
    new CouncilEvidenceNeedDetector();


  private readonly requestPlanner =
    new CouncilEvidenceRequestPlanner();


  private readonly invocation =
    new CouncilEvidenceRequestInvocation();



  detectNeed(
    input:
      CouncilAutonomousEvidenceAcquisitionInput,
  ):
    CouncilEvidenceNeed {

    return this.needDetector.detect({

      checkpoint:
        input.checkpoint,


      workId:
        input.workId,


      objective:
        input.objective,


      question:
        input.question,


      /*
       * Council only skips acquisition when
       * authoritative evidence state explicitly confirms:
       *
       * 1. evidence exists
       * 2. evidence is complete
       *
       * Missing state is treated as unavailable.
       */
      evidenceAvailable:
        input.evidenceAvailable === true,


      evidenceComplete:
        input.evidenceComplete === true,

    });

  }



  planRequest(
    input:
      CouncilAutonomousEvidenceAcquisitionInput,

    need:
      CouncilEvidenceNeed,

  ):
    CouncilEvidenceRequest | null {


    if (!need.needed) {

      return null;

    }


    return this.requestPlanner.plan({

      requester:
        input.requester,


      workId:
        input.workId,


      objective:
        input.objective,


      question:
        input.question,


      checkpoint:
        input.checkpoint,


      resource:
        input.resource,


      need,

    });

  }




  async requestEvidence(
    request:
      CouncilEvidenceRequest,

  ):
    Promise<CouncilEvidenceResponse> {


    return await this.invocation.invoke(
      request,
    );

  }





  async acquire(
    input:
      CouncilAutonomousEvidenceAcquisitionInput,

  ):
    Promise<CouncilAutonomousEvidenceAcquisitionResult> {


    const need =
      this.detectNeed(input);



    /*
     * Evidence already authoritative and complete.
     *
     * Council does not request again.
     */
    if (!need.needed) {


      return {

        need,


        request:
          null,


        response:
          null,


        acquired:
          false,


        available:
          true,


        bundle:
          null,

      };

    }




    const request =
      this.planRequest(
        input,
        need,
      );



    if (request === null) {


      return {

        need,


        request:
          null,


        response:
          null,


        acquired:
          false,


        available:
          false,


        bundle:
          null,

      };

    }




    /*
     * Council requests evidence through:
     *
     * Council
     *    ↓
     * Consultation Channel
     *    ↓
     * Bí Cảnh
     *    ↓
     * Evidence Bundle
     *
     * Council does not inspect substrate directly.
     */
    const response =
      await this.requestEvidence(
        request,
      );





    /*
     * IMPORTANT:
     *
     * A returned bundle means Bí Cảnh completed
     * evidence acquisition.
     *
     * Bundle completeness / authority is evaluated
     * by Decision Bridge.
     *
     * Example:
     *
     * bundle exists
     *     |
     *     +-- content available
     *     +-- runtime available
     *     +-- file evidence missing
     *     |
     *     +--> acquired = true
     *     +--> decisionReady = false
     *
     */
    const available =
      response.bundle !== null;




    const acquired =
      response.accepted === true
      &&
      response.bundle !== null;




    return {

      need,


      request,


      response,


      acquired,


      available,


      bundle:
        response.bundle,

    };

  }

}




export const councilAutonomousEvidenceAcquisition =
  new CouncilAutonomousEvidenceAcquisition();