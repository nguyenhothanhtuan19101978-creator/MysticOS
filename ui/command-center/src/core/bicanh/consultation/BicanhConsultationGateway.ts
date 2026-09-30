
import {
  queryBus,
} from "../../communication";

import type {
  BicanhConsultationRequest,
  BicanhConsultationResponse,
} from "./BicanhConsultationContract";

import {
  BicanhConsultationKnowledgeResolver,
} from "./BicanhConsultationKnowledgeResolver";

import {
  ConsultationEvidenceGroundingBuilder,
} from "./grounding/ConsultationEvidenceGroundingBuilder";

import type {
  EvidenceContentSnapshot,
} from "../evidence/content/EvidenceContentContract";

import type {
  CouncilBicanhEvidenceBundle,
} from "../evidence/bundle/CouncilBicanhEvidenceBundleContract";
import {
  isCouncilEvidenceRequest,
} from "./CouncilConsultationSemanticRouting";

import {
  CouncilAutonomousEvidenceAcquisition,
} from "./evidence/CouncilAutonomousEvidenceAcquisition";

export class BicanhConsultationGateway {

  private readonly resolver =
    new BicanhConsultationKnowledgeResolver();

  private readonly groundingBuilder =
    new ConsultationEvidenceGroundingBuilder();

  private readonly acquisition =
    new CouncilAutonomousEvidenceAcquisition();


  async consult(
    request: BicanhConsultationRequest,
  ): Promise<BicanhConsultationResponse> {

    const normalized =
      request.question.toLowerCase();


    /*
     * ============================================================
     * COUNCIL → BÍ CẢNH → GET_DASHBOARD_SNAPSHOT
     *
     * Hội đồng yêu cầu nội dung dashboard live.
     * ============================================================
     */

    if (
      normalized.includes("dashboard") ||
      normalized.includes("bảng điều khiển") ||
      normalized.includes("bảng điều khiển hiện tại") ||
      normalized.includes("live dashboard") ||
      normalized.includes("current dashboard")
    ) {

      const snapshot =
        queryBus.execute<EvidenceContentSnapshot>({
          name:
            "GET_DASHBOARD_SNAPSHOT",

          payload: {

  requester:
    request.requester,

  securityContext:
    request.securityContext,

},
        });


      if (snapshot === null) {

        return {

          source:
            "BICANH",

          question:
            request.question,

          answer:
            "Bí Cảnh không thể cung cấp dashboard snapshot.",

          references: [
            "GET_DASHBOARD_SNAPSHOT",
          ],

          grounding:
            this.groundingBuilder.build([
              {
                kind:
                  "FILE",

                reference:
                  "GET_DASHBOARD_SNAPSHOT",

                description:
                  "Bí Cảnh live dashboard snapshot capability",
              },
            ]),

          createdAt:
            new Date().toISOString(),

        };

      }


      const answer =
        [
          "LIVE DASHBOARD",
          "",
          `Source: ${snapshot.source.url}`,
          `Title: ${snapshot.source.title || "(untitled)"}`,
          `Route: ${snapshot.source.route}`,
          "",
          "Headings:",
          ...snapshot.headings.map(
            (heading) =>
              `- ${heading}`,
          ),
          "",
          "Visible Text:",
          snapshot.visibleText || "(empty)",
          "",
          "Counts:",
          `- Headings: ${snapshot.counts.headings}`,
          `- Interactive: ${snapshot.counts.interactive}`,
          `- Total elements: ${snapshot.counts.totalElements}`,
        ].join("\n");


      return {

        source:
          "BICANH",

        question:
          request.question,

        answer,

        references: [
          "GET_DASHBOARD_SNAPSHOT",
          "src/core/bicanh/evidence/content/",
        ],

        grounding:
          this.groundingBuilder.build([
            {
              kind:
                "FILE",

              reference:
                "GET_DASHBOARD_SNAPSHOT",

              description:
                "Bí Cảnh live dashboard snapshot capability",
            },
            {
              kind:
                "FILE",

              reference:
                "src/core/bicanh/evidence/content/",

              description:
                "Browser evidence content snapshot pipeline",
            },
          ]),

        createdAt:
          new Date().toISOString(),

      };

    }


    /*
     * ============================================================
     * COUNCIL → BÍ CẢNH → LIVE EVIDENCE BUNDLE
     *
     * MCK-BI-CANH-CONSULTATION-015
     *
     * STATUS / EVIDENCE
     *        ↓
     * GET_EVIDENCE_BUNDLE
     *        ├── GET_CONTENT
     *        ├── GET_RUNTIME
     *        └── GET_FILE_EVIDENCE
     *
     * File evidence resource/content MUST be surfaced directly
     * from the returned bundle.
     *
     * Không đọc GET_CONTENT trực tiếp.
     * Không dùng knowledge resolver cho live evidence.
     * ============================================================
     */

    const isEvidenceRequest =
  isCouncilEvidenceRequest(
    request.question,
    request.kind,
  );


    const isStatusRequest =
      request.kind === "STATUS";


    if (
      isEvidenceRequest ||
      isStatusRequest
    ) {

      console.log("[CDP-PROBE] GATEWAY:bundle-before");
      console.log(
  "GATEWAY QUERY BUS",
  queryBus.listQueries(),
);
      const acquisition =
  await this.acquisition.acquire({

    requester:
      request.requester,

    workId:
      "consultation-live-evidence",

    objective:
      "Acquire live evidence bundle for consultation",

    question:
      request.question,

    checkpoint:
      "LIVE",

    resource:
      request.resource,

    securityContext:
      request.securityContext,

  });



const resource =
  acquisition.bundle?.resource;



if (!resource) {

  throw new Error(
    "Consultation evidence acquisition failed: no resource",
  );

}



const bundle =
  await queryBus.executeAsync<CouncilBicanhEvidenceBundle>({
    name:
      "GET_EVIDENCE_BUNDLE",

    payload: {

      requester:
        request.requester,

      checkpoint:
        "LIVE",

      resource,

      securityContext:
        request.securityContext,

    },
  });


      console.log("[CDP-PROBE] GATEWAY:bundle-after");
      if (bundle === null) {

        return {

          source:
            "BICANH",

          question:
            request.question,

          answer:
            isStatusRequest
              ? "Bí Cảnh không thể tự động thu thập Live Evidence Bundle."
              : "Bí Cảnh không thể cung cấp Evidence Bundle.",

          references: [
            "GET_EVIDENCE_BUNDLE",
          ],

          grounding:
            this.groundingBuilder.build([
              {
                kind:
                  "FILE",

                reference:
                  "GET_EVIDENCE_BUNDLE",

                description:
                  isStatusRequest
                    ? "Bí Cảnh autonomous live evidence acquisition capability"
                    : "Bí Cảnh live Council Evidence Bundle capability",
              },
            ]),

          createdAt:
            new Date().toISOString(),

        };

      }


      /*
       * ------------------------------------------------------------
       * Normalize live content
       * ------------------------------------------------------------
       */

      const contentText =
        typeof bundle.content.content === "string"
          ? bundle.content.content
          : JSON.stringify(
              bundle.content.content,
              null,
              2,
            );


      /*
       * ------------------------------------------------------------
       * Normalize file evidence
       *
       * IMPORTANT:
       *
       * bundle.fileEvidence.evidence
       *        ↓
       * content
       * resource
       *
       * Đây là nguồn sự thật cho GET_FILE_EVIDENCE.
       * ------------------------------------------------------------
       */

      const fileEvidence =
        bundle.fileEvidence.evidence;


      const fileEvidenceContent =
        fileEvidence?.content ?? "";


      const normalizedFileEvidence =
        typeof fileEvidenceContent === "string"
          ? fileEvidenceContent
          : JSON.stringify(
              fileEvidenceContent,
              null,
              2,
            );


      const fileEvidenceResource =
        fileEvidence?.resource ??
        request.resource ??
        "(unknown)";


      /*
       * ------------------------------------------------------------
       * Build live evidence answer
       * ------------------------------------------------------------
       */

      const answer =
        [
          isStatusRequest
            ? "AUTONOMOUS LIVE OPERATIONAL ASSESSMENT"
            : "LIVE EVIDENCE BUNDLE",

          "",

          `Kind: ${bundle.kind}`,

          `Checkpoint: ${bundle.checkpoint}`,

          `Available: ${bundle.available}`,

          `Captured At: ${bundle.capturedAt}`,

          "",

          "Evidence Sources:",

          `- Content: ${bundle.content.available}`,

          `- Runtime: ${bundle.runtime.available}`,

          `- File Evidence: ${bundle.fileEvidence.available}`,

          "",

          "Manifest:",

          `- Complete: ${bundle.manifest.complete}`,

          "",

          "LIVE CONTENT:",

          contentText || "(empty)",

          "",

          "FILE EVIDENCE:",

          `Resource: ${fileEvidenceResource}`,

          `Available: ${bundle.fileEvidence.available}`,

          "",

          "FILE EVIDENCE CONTENT:",

          normalizedFileEvidence || "(empty)",

          ...(isStatusRequest
            ? [
                "",
                "NEXT STEP:",
                "Continue from the current live evidence state.",
              ]
            : []),

        ].join("\n");


      return {

        source:
          "BICANH",

        question:
          request.question,

        answer,

        references: [
          "GET_EVIDENCE_BUNDLE",
          "GET_CONTENT",
          "GET_RUNTIME",
          "GET_FILE_EVIDENCE",
        ],

        grounding:
          this.groundingBuilder.build([
            {
              kind:
                "FILE",

              reference:
                "GET_EVIDENCE_BUNDLE",

              description:
                isStatusRequest
                  ? "Bí Cảnh autonomous live Council Evidence Bundle acquisition"
                  : "Bí Cảnh live Council Evidence Bundle capability",
            },

            {
              kind:
                "FILE",

              reference:
                "GET_CONTENT",

              description:
                "Bí Cảnh live evidence content source",
            },

            {
              kind:
                "FILE",

              reference:
                "GET_RUNTIME",

              description:
                "Bí Cảnh live runtime evidence source",
            },

            {
              kind:
                "FILE",

              reference:
                "GET_FILE_EVIDENCE",

              description:
                "Bí Cảnh live file evidence retrieval source",
            },
          ]),

        createdAt:
          new Date().toISOString(),

      };

    }


    /*
     * ============================================================
     * CONSULTATION THÔNG THƯỜNG
     *
     * Không phải dashboard / status / evidence request
     * thì vẫn đi qua knowledge resolver.
     * ============================================================
     */



const result =
  this.resolver.resolve(
    request.question,
    request.kind,
  );


    return {

      source:
        "BICANH",

      question:
        request.question,

      answer:
        result.answer,

      references:
        result.references,

      grounding:
        this.groundingBuilder.build(
          result.references.map(
            (reference) => ({
              kind:
                "FILE",

              reference,

              description:
                "Bí Cảnh operational reference",
            }),
          ),
        ),

      createdAt:
        new Date().toISOString(),

    };

  }

}
