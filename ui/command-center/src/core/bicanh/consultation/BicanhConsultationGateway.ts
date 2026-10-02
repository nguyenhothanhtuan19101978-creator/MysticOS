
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
  await queryBus.executeAsync<EvidenceContentSnapshot>({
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


    
if (isEvidenceRequest || isStatusRequest) {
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

  /*
   * Autonomous acquisition đã đi qua:
   *
   * CouncilEvidenceRequestInvocation
   *        ↓
   * CouncilAutonomousEvidenceSupply
   *        ↓
   * GET_EVIDENCE_BUNDLE
   *
   * Vì vậy không gọi GET_EVIDENCE_BUNDLE lần thứ hai ở đây.
   */
  const bundle =
    acquisition.bundle;

  if (!bundle) {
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

  const contentText =
    typeof bundle.content.content === "string"
      ? bundle.content.content
      : JSON.stringify(
          bundle.content.content,
          null,
          2,
        );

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

  const answer = [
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
            "Bí Cảnh live Council Evidence Bundle capability",
        },

        {
          kind:
            "FILE",

          reference:
            "GET_CONTENT",

          description:
            "Bí Cảnh live evidence content capability",
        },

        {
          kind:
            "FILE",

          reference:
            "GET_RUNTIME",

          description:
            "Bí Cảnh live runtime evidence capability",
        },

        {
          kind:
            "FILE",

          reference:
            "GET_FILE_EVIDENCE",

          description:
            "Bí Cảnh live file evidence capability",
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
