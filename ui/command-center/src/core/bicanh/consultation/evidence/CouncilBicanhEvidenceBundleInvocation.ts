import {
  queryBus,
} from "../../../communication";

import type {
  CouncilBicanhEvidenceContentResponse,
} from "./CouncilBicanhEvidenceContentContract";

import type {
  CouncilBicanhEvidenceRuntimeResponse,
} from "./CouncilBicanhEvidenceRuntimeContract";

import type {
  CouncilBicanhEvidenceBundle,
  CouncilBicanhEvidenceBundleInvocation as InvocationContract,
  CouncilBicanhEvidenceBundleRequest,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import {
  CouncilBicanhEvidenceBundleAssembler,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleAssembler";

import type {
  CouncilBicanhEvidenceRetrievalResponse,
} from "../../evidence/retrieval/CouncilBicanhEvidenceRetrievalContract";

import type {
  CouncilBicanhRealityProofVerificationProvider,
} from "../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";

export class CouncilBicanhEvidenceBundleInvocation
  implements InvocationContract {

  private readonly assembler =
    new CouncilBicanhEvidenceBundleAssembler();

  private readonly realityProofVerificationProvider?:
    CouncilBicanhRealityProofVerificationProvider;

  constructor(
    realityProofVerificationProvider?:
      CouncilBicanhRealityProofVerificationProvider,
  ) {
    this.realityProofVerificationProvider =
      realityProofVerificationProvider;
  }
  async invoke(
    request:
      CouncilBicanhEvidenceBundleRequest,
  ):
    Promise<CouncilBicanhEvidenceBundle> {

    console.log(
      "=== ENTER EVIDENCE BUNDLE INVOCATION ===",
      JSON.stringify(
        {
          requester:
            request.requester,

          resource:
            request.resource,

          checkpoint:
            request.checkpoint,
        },
        null,
        2,
      ),
    );

    if (!request.resource) {
      throw new Error(
        "Council Evidence Bundle requires an evidence resource",
      );
    }

    /*
     * ============================================================
     * LIVE CONTENT
     *
     * Optional.
     *
     * Resource scoped content lookup.
     * ============================================================
     */

    let content:
      CouncilBicanhEvidenceContentResponse | null =
        null;

    try {
      content =
        await queryBus.executeAsync<CouncilBicanhEvidenceContentResponse>(
          {
            name:
              "GET_CONTENT",

            payload: {
              requester:
                request.requester,

              resource:
                request.resource,

              securityContext:
                request.securityContext,
            },
          },
        );

    }
    catch (error) {
      console.warn(
        "=== GET_CONTENT unavailable, continuing with file evidence ===",
        error instanceof Error
          ? error.message
          : error,
      );
    }

    /*
     * ============================================================
     * RUNTIME
     *
     * Optional runtime observation.
     * ============================================================
     */

    let runtime:
      CouncilBicanhEvidenceRuntimeResponse | null =
        null;

    try {
      runtime =
        await queryBus.executeAsync<CouncilBicanhEvidenceRuntimeResponse>(
          {
            name:
              "GET_RUNTIME",

            payload: {
              requester:
                request.requester,

              resource:
                request.resource,

              securityContext:
                request.securityContext,
            },
          },
        );

    }
    catch (error) {
      console.warn(
        "=== GET_RUNTIME unavailable ===",
        error instanceof Error
          ? error.message
          : error,
      );
    }

    /*
     * ============================================================
     * FILE EVIDENCE
     *
     * REQUIRED.
     *
     * Authoritative evidence source.
     * ============================================================
     */

    console.log(
      "=== BEFORE GET_FILE_EVIDENCE ===",
      JSON.stringify(
        {
          resource:
            request.resource,

          requester:
            request.requester,

          hasSecurityContext:
            !!request.securityContext,
        },
        null,
        2,
      ),
    );

    const fileEvidence =
      await queryBus.executeAsync<CouncilBicanhEvidenceRetrievalResponse>(
        {
          name:
            "GET_FILE_EVIDENCE",

          payload: {
            requester:
              request.requester,

            resource:
              request.resource,

            securityContext:
              request.securityContext,
          },
        },
      );

    console.error(
      "=== GET_FILE_EVIDENCE RAW RESULT ===",
      JSON.stringify(
        fileEvidence,
        null,
        2,
      ),
    );

    /*
     * ============================================================
     * COMPONENT DIAGNOSTIC
     *
     * Resource identity belongs to the bundle request.
     *
     * Content/runtime responses expose `source`, not `resource`.
     * ============================================================
     */

    console.log(
      "=== EVIDENCE BUNDLE COMPONENT DIAGNOSTIC ===",
      JSON.stringify(
        {
          requester:
            request.requester,

          resource:
            request.resource,

          content: {
            available:
              content?.available ?? false,
          },

          runtime: {
            available:
              runtime?.available ?? false,
          },

          fileEvidence: {
            available:
              fileEvidence?.available ?? false,

            resource:
              fileEvidence?.evidence?.resource,
          },
        },
        null,
        2,
      ),
    );

    /*
     * ============================================================
     * AUTHORITATIVE EVIDENCE GATE
     * ============================================================
     */

    if (
      !fileEvidence
      ||
      !fileEvidence.available
    ) {
      throw new Error(
        "Council Evidence Bundle requires GET_FILE_EVIDENCE evidence",
      );
    }

    /*
     * ============================================================
     * ASSEMBLE
     * ============================================================
     */

    const realityProofVerification =
      this.realityProofVerificationProvider
        ? await this.realityProofVerificationProvider.verify(
            request.resource,
          )
        : null;

    return this.assembler.assemble(
      request,
      content,
      runtime,
      fileEvidence,
      realityProofVerification,
    );
  }
}
