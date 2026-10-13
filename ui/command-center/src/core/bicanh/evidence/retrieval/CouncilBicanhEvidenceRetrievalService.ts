import type {
  CouncilBicanhEvidenceRetrievalRequest,
  CouncilBicanhEvidenceRetrievalResponse,
} from "./CouncilBicanhEvidenceRetrievalContract.js";

import {
  BrowserCouncilBicanhEvidenceFileProvider,
} from "./BrowserCouncilBicanhEvidenceFileProvider.js";

import type {
  CouncilBicanhEvidenceFileProvider,
} from "./CouncilBicanhEvidenceFileProvider.js";

import {
  securityEnforcementChain,
} from "../../../security/enforcement/SecurityEnforcementChain.js";


export class CouncilBicanhEvidenceRetrievalService {

  private readonly provider:
    CouncilBicanhEvidenceFileProvider;


  constructor(
    provider:
      CouncilBicanhEvidenceFileProvider =
        new BrowserCouncilBicanhEvidenceFileProvider(),
  ) {

    this.provider =
      provider;

  }


  async retrieve(
    request:
      CouncilBicanhEvidenceRetrievalRequest,
  ):
    Promise<CouncilBicanhEvidenceRetrievalResponse> {

    /*
     * ============================================================
     * SECURITY ENFORCEMENT BOUNDARY
     *
     * GET_FILE_EVIDENCE is an evidence-read operation.
     *
     * The request-scoped SecurityContext MUST arrive from the
     * caller. This service MUST NOT:
     *
     *   - create a SecurityContext
     *   - read SecurityContextManager as fallback
     *   - authenticate again
     *   - bypass the enforcement chain
     * ============================================================
     */

    const security =
      securityEnforcementChain.enforce({

        context:
          request.securityContext,

        capability:
          "EVIDENCE_READ",

        resource:
          request.resource,

      });


    /*
     * ------------------------------------------------------------
     * DEFAULT DENY
     * ------------------------------------------------------------
     */

    if (!security.allowed) {

      return {

        source:
          "BICANH",

        capability:
          "GET_FILE_EVIDENCE",

        available:
          false,

        evidence:
          null,

        retrievedAt:
          new Date().toISOString(),

      };

    }


    /*
     * ------------------------------------------------------------
     * AUTHORIZED EVIDENCE ACQUISITION
     * ------------------------------------------------------------
     */

    const file =
      await this.provider.capture(
        request.resource,
      );


    return {

      source:
        "BICANH",

      capability:
        "GET_FILE_EVIDENCE",

      available:
        file.available,

      evidence:
        file.available
          ? {

              kind:
                "FILE_CONTENT",

              resource:
                request.resource,

              content:
                file.content ?? "",

              capturedAt:
                file.capturedAt,

            }
          : null,

      retrievedAt:
        new Date().toISOString(),

    };

  }

}