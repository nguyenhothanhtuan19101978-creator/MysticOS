import {
  CouncilEvidenceNeedDetector,
} from "./CouncilEvidenceNeedDetector";


import {
  CouncilEvidenceRequestPlanner,
} from "./CouncilEvidenceRequestPlanner";


import {
  CouncilEvidenceRequestInvocation,
} from "./CouncilEvidenceRequestInvocation";


import {
  CouncilBicanhEvidenceRetrievalSurface,
} from "./CouncilBicanhEvidenceRetrievalSurface";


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


import type {
  CouncilBicanhCodeEvidenceProvider,
} from "../../evidence/retrieval/CouncilBicanhCodeEvidenceProvider";


export class CouncilAutonomousEvidenceAcquisition {


  private readonly needDetector =
    new CouncilEvidenceNeedDetector();


  private readonly requestPlanner =
    new CouncilEvidenceRequestPlanner();


  private readonly retrieval =
    new CouncilBicanhEvidenceRetrievalSurface();


  private readonly invocation:
    CouncilEvidenceRequestInvocation;


  constructor(
    codeEvidenceProvider?:
      CouncilBicanhCodeEvidenceProvider,
  ) {

    this.invocation =
      new CouncilEvidenceRequestInvocation(
        codeEvidenceProvider,
      );

  }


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
       * Council may suppress a new evidence request only when
       * authoritative evidence state explicitly confirms that
       * evidence is both available and complete.
       *
       * Missing state is intentionally treated as unavailable
       * and incomplete.
       *
       * Bicanh remains the authoritative evidence substrate.
       */
      evidenceAvailable:
        input.evidenceAvailable === true,

      evidenceComplete:
        input.evidenceComplete === true,

    });

  }


  private resolveResource(
    input:
      CouncilAutonomousEvidenceAcquisitionInput,
  ):
    string | undefined {

    if (input.resource) {
      return input.resource;
    }


    const retrieval =
      this.retrieval.retrieve({

        requester:
          input.requester,

        query:
          input.question,

      });


    if (
      retrieval.matches.length === 0
    ) {
      return undefined;
    }


    const bestMatch =
      retrieval.matches.reduce(
        (
          best,
          current,
        ) =>
          current.relevance > best.relevance
            ? current
            : best,
      );


    return bestMatch.resource;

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

      securityContext:
        input.securityContext,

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
     * Evidence is already authoritative, available, and complete.
     *
     * Council does not request evidence again.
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


    const resource =
      this.resolveResource(
        input,
      );


    /*
     * Council must fail closed when neither the caller nor
     * Bicanh retrieval can identify an evidence resource.
     */
    if (!resource) {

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


    const request =
      this.planRequest(
        {
          ...input,

          resource,

        },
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
     * Council requests authoritative evidence through the
     * Council <-> Bicanh Consultation Channel.
     */
    const response =
      await this.requestEvidence(
        request,
      );


    const available =
      response.available === true
      &&
      response.bundle !== null;


    return {

      need,

      request,

      response,

      acquired:
        response.accepted === true
        &&
        available,

      available,

      bundle:
        response.bundle,

    };

  }

}


export const councilAutonomousEvidenceAcquisition =
  new CouncilAutonomousEvidenceAcquisition();
