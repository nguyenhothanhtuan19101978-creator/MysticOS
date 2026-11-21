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
    request: CouncilBicanhEvidenceBundleRequest,
  ): Promise<CouncilBicanhEvidenceBundle> {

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
     * Resource-scoped content lookup.
     * ============================================================
     */

    let content:
      CouncilBicanhEvidenceContentResponse | null =
        null;

    try {
      content =
        await queryBus.executeAsync<CouncilBicanhEvidenceContentResponse>(
          {
            name: "GET_CONTENT",

            payload: {
              requester: request.requester,
              resource: request.resource,
              securityContext: request.securityContext,
            },
          },
        );
    } catch (error) {
      console.warn(
        "GET_CONTENT unavailable; continuing with file evidence.",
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
            name: "GET_RUNTIME",

            payload: {
              requester: request.requester,
              resource: request.resource,
              securityContext: request.securityContext,
            },
          },
        );
    } catch (error) {
      console.warn(
        "GET_RUNTIME unavailable.",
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

    const fileEvidence =
      await queryBus.executeAsync<CouncilBicanhEvidenceRetrievalResponse>(
        {
          name: "GET_FILE_EVIDENCE",

          payload: {
            requester: request.requester,
            resource: request.resource,
            securityContext: request.securityContext,
          },
        },
      );

    /*
     * ============================================================
     * AUTHORITATIVE EVIDENCE GATE
     * ============================================================
     */

    if (
      !fileEvidence ||
      !fileEvidence.available
    ) {
      throw new Error(
        "Council Evidence Bundle requires GET_FILE_EVIDENCE evidence",
      );
    }

    /*
     * ============================================================
     * REALITY PROOF VERIFICATION
     *
     * Verify only the target held by the trusted provider. The evidence
     * resource above may be a .txt file and is deliberately not forwarded
     * as a target selector.
     * ============================================================
     */

    const realityProofVerification =
      this.realityProofVerificationProvider
        ? await this.realityProofVerificationProvider.verify()
        : null;

    /*
     * ============================================================
     * ASSEMBLE
     * ============================================================
     */

    return this.assembler.assemble(
      request,
      content,
      runtime,
      fileEvidence,
      realityProofVerification,
    );
  }
}
