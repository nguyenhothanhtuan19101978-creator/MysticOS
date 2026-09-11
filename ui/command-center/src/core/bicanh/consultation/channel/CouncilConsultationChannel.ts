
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
  COUNCIL_AUTONOMOUS_EVIDENCE_WORK_QUERY,
  COUNCIL_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE_QUERY,
} from "./CouncilConsultationChannelContract";

import type {
  CouncilConsultationChannelRequest,
  CouncilConsultationChannelResponse,
  CouncilEvidenceRequestChannelRequest,
  CouncilEvidenceRequestChannelResponse,
  CouncilAutonomousEvidenceWorkChannelRequest,
  CouncilAutonomousEvidenceWorkChannelResponse,
  CouncilAutonomousEvidenceWorkProvenanceChannelRequest,
  CouncilAutonomousEvidenceWorkProvenanceChannelResponse,
} from "./CouncilConsultationChannelContract";

import {
  CouncilBicanhEvidenceRetrievalSurface,
} from "../evidence/CouncilBicanhEvidenceRetrievalSurface";

import {
  CouncilEvidenceRequestInvocation,
} from "../evidence/CouncilEvidenceRequestInvocation";

import {
  CouncilBicanhAutonomousEvidenceWorkInvocation,
} from "../evidence/CouncilBicanhAutonomousEvidenceWorkInvocation";

import {
  CouncilBicanhAutonomousEvidenceWorkProvenanceInvocation,
} from "../evidence/CouncilBicanhAutonomousEvidenceWorkProvenanceInvocation";

import {
  securityEnforcementChain,
} from "../../../security";
import type {
  CouncilBicanhCodeEvidenceProvider,
} from "../../evidence/retrieval/CouncilBicanhCodeEvidenceProvider";

export class CouncilConsultationChannel {

  private readonly invocation =
    new CouncilBicanhConsultationInvocation();


  private readonly evidenceSurface =
    new CouncilBicanhEvidenceRetrievalSurface();


  private readonly evidenceRequestInvocation:
  CouncilEvidenceRequestInvocation;

  private readonly autonomousEvidenceWorkInvocation:
  CouncilBicanhAutonomousEvidenceWorkInvocation;

  private readonly autonomousEvidenceWorkProvenanceInvocation =
    new CouncilBicanhAutonomousEvidenceWorkProvenanceInvocation();
constructor(
  codeEvidenceProvider?:
    CouncilBicanhCodeEvidenceProvider,
) {
  this.evidenceRequestInvocation =
    new CouncilEvidenceRequestInvocation(
      codeEvidenceProvider,
    );

  this.autonomousEvidenceWorkInvocation =
    new CouncilBicanhAutonomousEvidenceWorkInvocation(
      undefined,
      codeEvidenceProvider,
    );
}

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

        const request =
          payload as CouncilConsultationChannelRequest;

        return this.handle(request);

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

        const request =
          payload as CouncilEvidenceRequestChannelRequest;

        return this.requestEvidence(request);

      },
    );


    /*
     * ============================================================
     * COUNCIL AUTONOMOUS EVIDENCE WORK
     *
     * MCK-BI-CANH-CONSULTATION-015
     *
     * Council Work / Objective
     *        ↓
     * CouncilConsultationChannel
     *        ↓
     * Autonomous Evidence Work
     *        ↓
     * Bí Cảnh Evidence Substrate
     *
     * Đây là primary Council Work evidence path.
     *
     * Council không tự thu thập evidence.
     * Council gửi Work / Objective / Question xuống Bí Cảnh.
     * Bí Cảnh thực hiện evidence acquisition.
     * ============================================================
     */

    queryBus.registerAsync(
      COUNCIL_AUTONOMOUS_EVIDENCE_WORK_QUERY,
      async (payload) => {

        const request =
          payload as CouncilAutonomousEvidenceWorkChannelRequest;

        return this.requestAutonomousEvidenceWork(request);

      },
    );


    /*
     * ============================================================
     * COUNCIL AUTONOMOUS EVIDENCE WORK PROVENANCE
     *
     * Council
     *   ↓
     * Autonomous Evidence Work Provenance Request
     *   ↓
     * Autonomous Evidence Work
     *   ↓
     * Evidence provenance
     * ============================================================
     */

    queryBus.registerAsync(
      COUNCIL_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE_QUERY,
      async (payload) => {

        const request =
          payload as
            CouncilAutonomousEvidenceWorkProvenanceChannelRequest;

        return this.requestAutonomousEvidenceWorkProvenance(
          request,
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

        const request =
          payload as {
            requester: string;
            query: string;
          };

        return this.evidenceSurface.retrieve(
          request,
        );

      },
    );

  }


  async ask(
    request: CouncilConsultationChannelRequest,
  ): Promise<CouncilConsultationChannelResponse> {

    return this.handle(request);

  }


  /*
   * ============================================================
   * REQUEST AUTONOMOUS EVIDENCE WORK
   *
   * Council Work → Bí Cảnh
   *
   * Security được enforce tại channel boundary.
   * ============================================================
   */

  async requestAutonomousEvidenceWork(
    request: CouncilAutonomousEvidenceWorkChannelRequest,
  ): Promise<CouncilAutonomousEvidenceWorkChannelResponse> {

    const security =
      securityEnforcementChain.enforce({

        context:
          request.securityContext,

        capability:
          "EVIDENCE_READ",

        resource:
          "bicanh.consultation",

      });


    /*
     * ------------------------------------------------------------
     * DENIED
     * ------------------------------------------------------------
     */

    if (!security.allowed) {

      throw new Error(
        "Council autonomous evidence work denied by security boundary",
      );

    }


    /*
     * ------------------------------------------------------------
     * ACCEPTED
     *
     * Delegate autonomous evidence work to Bí Cảnh.
     *
     * Council không tự GET_CONTENT.
     * Council không tự GET_FILE_EVIDENCE.
     * Council không tự dựng evidence bundle.
     * ------------------------------------------------------------
     */

    const work =
  await this.autonomousEvidenceWorkInvocation.invoke({

    workId:
      request.workId,

    objective:
      request.objective,

    requester:
      request.requester,

    checkpoint:
      request.checkpoint,

    question:
      request.question,

    resource:
      request.resource,

    securityContext:
      request.securityContext,

  });


    return {

      work,

      security,

    };

  }


  /*
   * ============================================================
   * REQUEST AUTONOMOUS EVIDENCE WORK PROVENANCE
   *
   * Council
   *   ↓
   * Consultation Channel
   *   ↓
   * Autonomous Evidence Work Provenance
   *   ↓
   * Evidence substrate provenance
   * ============================================================
   */

  async requestAutonomousEvidenceWorkProvenance(
    request:
      CouncilAutonomousEvidenceWorkProvenanceChannelRequest,
  ): Promise<CouncilAutonomousEvidenceWorkProvenanceChannelResponse> {

    const security =
      securityEnforcementChain.enforce({

        context:
          request.securityContext,

        capability:
          "EVIDENCE_READ",

        resource:
          "bicanh.consultation",

      });


    /*
     * ------------------------------------------------------------
     * DENIED
     * ------------------------------------------------------------
     */

    if (!security.allowed) {

      throw new Error(
        "Council autonomous evidence work provenance denied by security boundary",
      );

    }


    /*
     * ------------------------------------------------------------
     * ACCEPTED
     * ------------------------------------------------------------
     */

    const provenance =
      await this.autonomousEvidenceWorkProvenanceInvocation.invoke({

        workId:
          request.workId,

        objective:
          request.objective,

        requester:
          request.requester,

        checkpoint:
          request.checkpoint,

        question:
          request.question,

        resource:
          request.resource,

        securityContext:
          request.securityContext,

      });


    return {

      provenance,

      security,

    };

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
     * ------------------------------------------------------------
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

    securityContext:
      request.securityContext,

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


  /*
   * ============================================================
   * STANDARD CONSULTATION
   *
   * Council
   *   ↓
   * Consultation Channel
   *   ↓
   * Bicanh Consultation Invocation
   *   ↓
   * Bí Cảnh
   * ============================================================
   */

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


    /*
     * ------------------------------------------------------------
     * DENIED
     * ------------------------------------------------------------
     */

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


    /*
     * ------------------------------------------------------------
     * ACCEPTED
     * ------------------------------------------------------------
     */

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

