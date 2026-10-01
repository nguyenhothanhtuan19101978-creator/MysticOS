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

import type {
  CouncilBicanhCodeEvidenceProvider,
} from "../../evidence/retrieval/CouncilBicanhCodeEvidenceProvider";

import {
  DefaultCouncilBicanhEvidenceResourceDiscovery,
} from "../../evidence/discovery/CouncilBicanhEvidenceResourceDiscovery";

import {
  NodeCouncilBicanhEvidenceResourceCatalog,
} from "../../evidence/discovery/NodeCouncilBicanhEvidenceResourceCatalog";

import type {
  CouncilBicanhEvidenceResourceDiscovery,
} from "../../evidence/discovery/CouncilBicanhEvidenceResourceDiscoveryContract";

export class CouncilAutonomousEvidenceAcquisition {
  private readonly resourceDiscovery:
    CouncilBicanhEvidenceResourceDiscovery;

  private readonly needDetector =
    new CouncilEvidenceNeedDetector();

  private readonly requestPlanner =
    new CouncilEvidenceRequestPlanner();

  private readonly invocation:
    CouncilEvidenceRequestInvocation;

  constructor(
    codeEvidenceProvider?: CouncilBicanhCodeEvidenceProvider,
    resourceDiscovery:
      CouncilBicanhEvidenceResourceDiscovery =
        new DefaultCouncilBicanhEvidenceResourceDiscovery(
          new NodeCouncilBicanhEvidenceResourceCatalog(),
        ),
  ) {
    this.resourceDiscovery =
      resourceDiscovery;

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

  private async resolveResource(
    input:
      CouncilAutonomousEvidenceAcquisitionInput,
  ):
    Promise<string | undefined> {
    /*
     * An explicitly supplied resource remains authoritative for
     * the current request. Discovery is only required when the
     * caller has not supplied one.
     */
    if (input.resource) {
      return input.resource;
    }

    const discovery =
      await this.resourceDiscovery.discover({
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
      });
console.log("=== AUTONOMOUS EVIDENCE DISCOVERY ===");
console.log(
  JSON.stringify(
    {
      objective: input.objective,
      question: input.question,
      checkpoint: input.checkpoint,
      available: discovery.available,
      candidates: discovery.candidates,
    },
    null,
    2,
  ),
);
    if (
      !discovery.available ||
      discovery.candidates.length === 0
    ) {
      return undefined;
    }

    /*
     * Discovery already orders candidates by relevance.
     * Council therefore consumes the highest-ranked candidate.
     */
    return discovery.candidates[0]?.resource;
  }

  planRequest(
    input:
      CouncilAutonomousEvidenceAcquisitionInput,

    need:
      CouncilEvidenceNeed,

    resource?:
      string,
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
        resource ?? input.resource,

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
      input.evidenceAvailable === true,

    bundle:
      null,
  };
}

    /*
     * When no resource is supplied, Council autonomously asks
     * the dedicated evidence-resource discovery boundary to
     * identify an evidence resource.
     */
    const resource =
      await this.resolveResource(
        input,
      );

    /*
     * Council must fail closed when neither the caller nor
     * autonomous resource discovery can identify an evidence
     * resource.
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
        input,
        need,
        resource,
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


    console.log(
      "=== AUTONOMOUS EVIDENCE RESPONSE DIAGNOSTIC ===",
      JSON.stringify(
        {
          accepted:
            response.accepted,

          available:
            response.available,

          hasBundle:
            response.bundle !== null,

          bundleResource:
            response.bundle?.resource,

          bundleKind:
            response.bundle?.kind,

          bundleCheckpoint:
            response.bundle?.checkpoint,

          requestResource:
            request.resource,

          requestRequester:
            request.requester,

          requestCheckpoint:
            request.checkpoint,

          requestWorkId:
            request.workId,

          requestSecurityContext:
            request.securityContext,

        },
        null,
        2,
      ),
    );


    const available =
      response.available === true &&
      response.bundle !== null;



    if (!available) {

      console.log(
        "=== AUTONOMOUS EVIDENCE ACQUISITION FAILED ===",
        JSON.stringify(
          {
            need,

            request,

            responseAccepted:
              response.accepted,

            responseAvailable:
              response.available,

            hasBundle:
              response.bundle !== null,

            reason:
              "Evidence response did not contain authoritative bundle",
          },
          null,
          2,
        ),
      );

    }



    return {

      need,


      request,


      response,


      acquired:
        response.accepted === true &&
        available,


      available,


      bundle:
        response.bundle,

    };

  }

}



export const councilAutonomousEvidenceAcquisition =
  new CouncilAutonomousEvidenceAcquisition();