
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

import {
  isCouncilEvidenceRequest,
} from "../CouncilConsultationSemanticRouting";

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
     *   ?
     * CouncilConsultationChannel
     *   ?
     * BicanhConsultationInvocation
     *   ?
     * Bí C?nh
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
     *   ?
     * Evidence Request
     *   ?
     * CouncilEvidenceRequestInvocation
     *   ?
     * GET_EVIDENCE_BUNDLE
     *   ?
     * Bí C?nh Evidence Substrate
     *   ?
     * Evidence Response
     *
     * Ðây là du?ng evidence chính th?c c?a Council.
     *
     * Council KHÔNG t? GET_CONTENT.
     * Council KHÔNG t? GET_FILE_EVIDENCE.
     * Council yêu c?u Bí C?nh cung c?p evidence.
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
     *        ?
     * CouncilConsultationChannel
     *        ?
     * Autonomous Evidence Work
     *        ?
     * Bí C?nh Evidence Substrate
     *
     * Ðây là primary Council Work evidence path.
     *
     * Council không t? thu th?p evidence.
     * Council g?i Work / Objective / Question xu?ng Bí C?nh.
     * Bí C?nh th?c hi?n evidence acquisition.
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
     *   ?
     * Autonomous Evidence Work Provenance Request
     *   ?
     * Autonomous Evidence Work
     *   ?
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
     * Gi? l?i d? tuong thích các capability retrieval hi?n h?u.
     *
     * Ðây KHÔNG ph?i du?ng Council Evidence Request chính.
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
   * Council Work ? Bí C?nh
   *
   * Security du?c enforce t?i channel boundary.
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
     * Delegate autonomous evidence work to Bí C?nh.
     *
     * Council không t? GET_CONTENT.
     * Council không t? GET_FILE_EVIDENCE.
     * Council không t? d?ng evidence bundle.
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
   *   ?
   * Consultation Channel
   *   ?
   * Autonomous Evidence Work Provenance
   *   ?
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
   * Council th?c s? yêu c?u Bí C?nh l?y evidence.
   *
   * Ðây là boundary c?a Evidence Request / Response Channel.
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
     * Không l?y security context t? global state.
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
     * Tr? v? m?t Evidence Response h?p l?,
     * thay vì undefined ho?c throw.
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
     * Delegate acquisition to Bí C?nh.
     *
     * Council không t? thu th?p evidence.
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
     * Invocation response dã ch?a:
     *
     *   kind
     *   request
     *   accepted
     *   available
     *   bundle
     *   respondedAt
     *
     * Channel b? sung security.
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
   *   ?
   * Consultation Channel
   *   ?
   * Bicanh Consultation Invocation
   *   ?
   * Bí C?nh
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
     * AUTONOMOUS EVIDENCE CONSULTATION
     *
     * Standard Council consultation remains the public surface.
     * For explicit EVIDENCE requests, reuse the existing
     * Autonomous Evidence Work substrate so Bí C?nh performs
     * evidence acquisition, code evidence discovery, authority
     * evaluation, and Decision Context establishment.
     * ------------------------------------------------------------
     */

    if (
  isCouncilEvidenceRequest(
    request.question,
    request.kind,
  )
) {

      const work =
        await this.autonomousEvidenceWorkInvocation.invoke({

          workId:
            `COUNCIL-CONSULTATION-${Date.now()}`,

          objective:
            "Acquire current authoritative Bí C?nh evidence for Council consultation",

          requester:
            request.requester,

          checkpoint:
            "LIVE",

          question:
            request.question,

          resource:
            request.resource,

          securityContext:
            context!,

        });

      const now =
        new Date().toISOString();

     const references = [
  "COUNCIL_AUTONOMOUS_EVIDENCE_WORK",
  "GET_EVIDENCE_BUNDLE",
  "GET_CONTENT",
  "GET_RUNTIME",
  "GET_FILE_EVIDENCE",
  "COUNCIL_EVIDENCE_AUTHORITY",
  "COUNCIL_DECISION_CONTEXT",
];

const groundingReferences = [
  {
    kind: "CAPABILITY",
    reference: "COUNCIL_AUTONOMOUS_EVIDENCE_WORK",
    description:
      "Autonomous Council evidence acquisition and Decision Context workflow.",
  },
  {
    kind: "CAPABILITY",
    reference: "GET_EVIDENCE_BUNDLE",
    description:
      "Assembled current Bí C?nh evidence bundle.",
  },
  {
    kind: "CAPABILITY",
    reference: "GET_CONTENT",
    description:
      "Current Bí C?nh content evidence.",
  },
  {
    kind: "CAPABILITY",
    reference: "GET_RUNTIME",
    description:
      "Current Bí C?nh runtime evidence.",
  },
  {
    kind: "FILE",
    reference: "GET_FILE_EVIDENCE",
    description:
      "Retrieved file evidence through the authorized evidence boundary.",
  },
  {
    kind: "CAPABILITY",
    reference: "COUNCIL_EVIDENCE_AUTHORITY",
    description:
      "Evidence authority evaluation for Council decision use.",
  },
  {
    kind: "CHECKPOINT",
    reference: "COUNCIL_DECISION_CONTEXT",
    description:
      "Decision Context established from authoritative evidence.",
  },
] as const;

      const answer = [
  "AUTONOMOUS LIVE EVIDENCE WORK",
  `Resource: ${request.resource ?? "default"}`,
  `Work ID: ${work.workId}`,
        `Checkpoint: ${work.checkpoint}`,
        `Evidence Available: ${work.evidenceAvailable}`,
        `Authority: ${work.authority?.authoritative ?? false}`,
        `Decision Ready: ${work.decisionReady}`,
        `Assessment: ${work.assessment}`,
        `Severity: ${work.severity}`,
        "",
        "EVIDENCE CONTENT:",
        JSON.stringify(work.evidenceContent, null, 2),
        "",
        "FILE EVIDENCE CONTENT:",
        work.fileEvidenceContent ?? "",
        "",
        "DECISION CONTEXT:",
        JSON.stringify(work.decisionContext, null, 2),
        "",
        `Summary: ${work.summary}`,
      ].join("\\n");

      return {

        channel:
          "COUNCIL_BICANH_CONSULTATION",

        accepted:
          true,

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

          answer,

          references,

          grounding: {
  grounded:
    work.evidenceAvailable === true &&
    work.authority?.authoritative === true,

  references:
    groundingReferences,

  createdAt:
    now,
},

          createdAt:
            now,

        },

        respondedAt:
          now,

      };

    }


    /*
     * ------------------------------------------------------------
     * STANDARD CONSULTATION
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
