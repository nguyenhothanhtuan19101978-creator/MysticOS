import { queryBus } from "../../../communication";

import {
  CouncilBicanhConsultationInvocation,
} from "../invocation/CouncilBicanhConsultationInvocation";

import type {
  CouncilBicanhConsultationInvocationRequest,
} from "../invocation/CouncilBicanhConsultationInvocationContract";

import {
  COUNCIL_BICANH_CONSULTATION_QUERY,
  COUNCIL_EVIDENCE_REQUEST_QUERY,
} from "./CouncilConsultationChannelContract";

import type {
  CouncilConsultationChannelRequest,
  CouncilConsultationChannelResponse,
  CouncilEvidenceRequestChannelRequest,
  CouncilEvidenceRequestChannelResponse,
} from "./CouncilConsultationChannelContract";

import {
  CouncilBicanhEvidenceRetrievalSurface,
} from "../evidence/CouncilBicanhEvidenceRetrievalSurface";

import {
  CouncilEvidenceRequestInvocation,
} from "../evidence/CouncilEvidenceRequestInvocation";

import {
  securityEnforcementChain,
} from "../../../security";


export class CouncilConsultationChannel {

  private readonly invocation =
    new CouncilBicanhConsultationInvocation();

  private readonly evidenceSurface =
    new CouncilBicanhEvidenceRetrievalSurface();

  private readonly evidenceRequestInvocation =
    new CouncilEvidenceRequestInvocation();


  register(): void {

    /*
     * ============================================================
     * COUNCIL CONSULTATION CHANNEL
     *
     * Council
     *   ↓
     * CouncilConsultationChannel
     *   ↓
     * BicanhConsultationInvocation
     *   ↓
     * Bí Cảnh
     * ============================================================
     */

    queryBus.registerAsync(
      COUNCIL_BICANH_CONSULTATION_QUERY,
      async (payload) => {

        return this.handle(
          payload as CouncilConsultationChannelRequest,
        );

      },
    );


    /*
     * ============================================================
     * COUNCIL EVIDENCE REQUEST / RESPONSE CHANNEL
     *
     * MCK-BI-CANH-CONSULTATION-015
     *
     * Council
     *   ↓
     * Evidence Request
     *   ↓
     * CouncilEvidenceRequestInvocation
     *   ↓
     * GET_EVIDENCE_BUNDLE
     *   ↓
     * Bí Cảnh Evidence Substrate
     *   ↓
     * Evidence Response
     *
     * Đây là đường evidence chính thức của Council.
     *
     * Council KHÔNG tự GET_CONTENT.
     * Council KHÔNG tự GET_FILE_EVIDENCE.
     * Council yêu cầu Bí Cảnh cung cấp evidence.
     * ============================================================
     */

    queryBus.registerAsync(
      COUNCIL_EVIDENCE_REQUEST_QUERY,
      async (payload) => {

        return this.requestEvidence(
          payload as CouncilEvidenceRequestChannelRequest,
        );

      },
    );


    /*
     * ============================================================
     * LEGACY / DIRECT RETRIEVAL SURFACE
     *
     * Giữ lại để tương thích các capability retrieval hiện hữu.
     *
     * Đây KHÔNG phải đường Council Evidence Request chính.
     * ============================================================
     */

    queryBus.register(
      "COUNCIL_EVIDENCE_RETRIEVAL",
      (payload) => {

        return this.evidenceSurface.retrieve(
          payload as {
            requester: string;
            query: string;
          },
        );

      },
    );

  }


  async ask(
    request: CouncilConsultationChannelRequest,
  ): Promise<CouncilConsultationChannelResponse> {

    return await this.handle(request);

  }


  /*
   * ============================================================
   * REQUEST EVIDENCE
   *
   * Council thực sự yêu cầu Bí Cảnh lấy evidence.
   *
   * Đây là boundary của Evidence Request / Response Channel.
   * ============================================================
   */

  async requestEvidence(
    request: CouncilEvidenceRequestChannelRequest,
  ): Promise<CouncilEvidenceRequestChannelResponse> {

    const context =
      request.securityContext;


    /*
     * Security belongs to the request boundary.
     *
     * Không lấy security context từ global state.
     */

    const security =
      securityEnforcementChain.enforce({

        context,

        capability:
          "EVIDENCE_READ",

        resource:
          "bicanh.consultation",

      });


    /*
     * ------------------------------------------------------------
     * DENIED
     *
     * Trả về một Evidence Response hợp lệ,
     * thay vì undefined hoặc throw.
     * ------------------------------------------------------------
     */

    if (!security.allowed) {

      const now =
        new Date().toISOString();


      return {

        kind:
          "COUNCIL_EVIDENCE_RESPONSE",

        request,

        accepted:
          false,

        available:
          false,

        bundle:
          null,

        respondedAt:
          now,

        security,

      };

    }


    /*
     * ------------------------------------------------------------
     * ACCEPTED
     *
     * Delegate acquisition to Bí Cảnh.
     *
     * Council không tự thu thập evidence.
     */

    const response =
  await this.evidenceRequestInvocation.invoke({

    requester:
      request.requester,

    checkpoint:
      request.checkpoint,

    resource:
      request.resource,

    kind:
      request.kind,

    workId:
      request.workId,

    objective:
      request.objective,

    question:
      request.question,

  });


    /*
     * ------------------------------------------------------------
     * Attach channel-level security result.
     *
     * Invocation response đã chứa:
     *
     *   kind
     *   request
     *   accepted
     *   available
     *   bundle
     *   respondedAt
     *
     * Channel bổ sung security.
     * ------------------------------------------------------------
     */

    return {

      ...response,

      security,

    };

  }


  private async handle(
    request: CouncilConsultationChannelRequest,
  ): Promise<CouncilConsultationChannelResponse> {

    /*
     * Security context belongs to the request boundary.
     *
     * Do not silently replace it with global state.
     *
     * This is important because a Council consultation may
     * arrive from different runtime surfaces.
     */

    const context =
      request.securityContext;


    const security =
      securityEnforcementChain.enforce({

        context,

        capability:
          "EVIDENCE_READ",

        resource:
          "bicanh.consultation",

      });


    if (!security.allowed) {

      const now =
        new Date().toISOString();


      return {

        channel:
          "COUNCIL_BICANH_CONSULTATION",

        accepted:
          false,

        requester:
          request.requester,

        question:
          request.question,

        security,

        consultation: {

          source:
            "BICANH",

          question:
            request.question,

          answer:
            "",

          grounding: {

            grounded:
              false,

            references:
              [],

            createdAt:
              now,

          },

          references:
            [],

          createdAt:
            now,

        },

        respondedAt:
          now,

      };

    }


    const invocationRequest:
      CouncilBicanhConsultationInvocationRequest = {

      requester:
        request.requester,

      question:
        request.question,

      kind:
        request.kind,

      resource:
        request.resource,

      securityContext:
        context!,

    };


    const result =
      await this.invocation.invoke(
        invocationRequest,
      );


    return {

      channel:
        "COUNCIL_BICANH_CONSULTATION",

      accepted:
        result.invoked,

      requester:
        request.requester,

      question:
        request.question,

      security,

      consultation:
        result.consultation,

      respondedAt:
        new Date().toISOString(),

    };

  }

}