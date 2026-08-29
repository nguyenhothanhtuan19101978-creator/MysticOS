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

export class BicanhConsultationGateway {

  private readonly resolver =
    new BicanhConsultationKnowledgeResolver();

  private readonly groundingBuilder =
    new ConsultationEvidenceGroundingBuilder();


  async consult(
  request: BicanhConsultationRequest,
): Promise<BicanhConsultationResponse> {

    const normalized =
      request.question.toLowerCase();


    /*
     * Council → Bí Cảnh → GET_DASHBOARD_SNAPSHOT
     *
     * Hội đồng yêu cầu nội dung dashboard live.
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
              "COUNCIL",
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
                kind: "FILE",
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
              kind: "FILE",
              reference:
                "GET_DASHBOARD_SNAPSHOT",
              description:
                "Bí Cảnh live dashboard snapshot capability",
            },
            {
              kind: "FILE",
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
 * COUNCIL → BÍ CẢNH → GET_EVIDENCE_BUNDLE
 *
 * MCK-BI-CANH-CONSULTATION-013.4
 *
 * Evidence requests must use the live Evidence Bundle rather
 * than reading GET_CONTENT directly.
 *
 * Bundle:
 *
 *   GET_CONTENT
 *   GET_RUNTIME
 *   GET_FILE_EVIDENCE
 *
 * Security authorization remains owned by
 * CouncilConsultationChannel:
 *
 *   EVIDENCE_READ
 *        ↓
 *   Bicanh Consultation
 *        ↓
 *   GET_EVIDENCE_BUNDLE
 * ============================================================
 */

if (
  request.kind === "EVIDENCE" ||
  normalized.includes("evidence") ||
  normalized.includes("content") ||
  normalized.includes("nội dung") ||
  normalized.includes("bằng chứng")
) {

  const bundle =
    await queryBus.executeAsync({
      name:
        "GET_EVIDENCE_BUNDLE",

      payload: {

        requester:
          request.requester,

        checkpoint:
          "LIVE",

      },

    });


  if (bundle === null) {

    return {

      source:
        "BICANH",

      question:
        request.question,

      answer:
        "Bí Cảnh không thể cung cấp Evidence Bundle.",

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
              "Bí Cảnh live Council Evidence Bundle capability",
          },
        ]),

      createdAt:
        new Date().toISOString(),

    };

  }


  const evidenceBundle =
  bundle as CouncilBicanhEvidenceBundle;




  const contentText =
  typeof evidenceBundle.content.content === "string"
    ? evidenceBundle.content.content
    : JSON.stringify(
        evidenceBundle.content.content,
        null,
        2,
      );

const fileEvidenceContent =
  evidenceBundle.fileEvidence.evidence?.content ?? "";


const normalizedFileEvidence =
  typeof fileEvidenceContent === "string"
    ? fileEvidenceContent
    : JSON.stringify(
        fileEvidenceContent,
        null,
        2,
      );


const answer =
  [
    "LIVE EVIDENCE BUNDLE",
    "",
    `Kind: ${evidenceBundle.kind}`,
    `Checkpoint: ${evidenceBundle.checkpoint}`,
    `Available: ${evidenceBundle.available}`,
    `Captured At: ${evidenceBundle.capturedAt}`,
    "",
    "Evidence Sources:",
    `- Content: ${evidenceBundle.content.available}`,
    `- Runtime: ${evidenceBundle.runtime.available}`,
    `- File Evidence: ${evidenceBundle.fileEvidence.available}`,
    "",
    "Manifest:",
    `- Complete: ${evidenceBundle.manifest.complete}`,
    "",
    "LIVE CONTENT:",
    contentText || "(empty)",
    "",
    "FILE EVIDENCE CONTENT:",
    normalizedFileEvidence || "(empty)",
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
            "Bí Cảnh live evidence content source",
        },
        {
          kind:
            "FILE",

          reference:
            "GET_RUNTIME",

          description:
            "Bí Cảnh runtime evidence source",
        },
        {
          kind:
            "FILE",

          reference:
            "GET_FILE_EVIDENCE",

          description:
            "Bí Cảnh file evidence retrieval source",
        },
      ]),

    createdAt:
      new Date().toISOString(),

  };

}
    if (request.kind === "GET_CONTENT") {

      const content =
        queryBus.execute({
          name:
            "GET_CONTENT",
        });


        const contentText =
    typeof evidenceBundle.content.content === "string"
      ? evidenceBundle.content.content
      : JSON.stringify(
          evidenceBundle.content.content,
          null,
          2,
        );

  const fileEvidenceContent =
    evidenceBundle.fileEvidence.evidence?.content ?? "";

  const normalizedFileEvidence =
    typeof fileEvidenceContent === "string"
      ? fileEvidenceContent
      : JSON.stringify(
          fileEvidenceContent,
          null,
          2,
        );

  const answer =
    [
      "LIVE EVIDENCE BUNDLE",
      "",
      `Kind: ${evidenceBundle.kind}`,
      `Checkpoint: ${evidenceBundle.checkpoint}`,
      `Available: ${evidenceBundle.available}`,
      `Captured At: ${evidenceBundle.capturedAt}`,
      "",
      "Evidence Sources:",
      `- Content: ${evidenceBundle.content.available}`,
      `- Runtime: ${evidenceBundle.runtime.available}`,
      `- File Evidence: ${evidenceBundle.fileEvidence.available}`,
      "",
      "Manifest:",
      `- Complete: ${evidenceBundle.manifest.complete}`,
      "",
      "LIVE CONTENT:",
      contentText || "(empty)",
      "",
      "FILE EVIDENCE CONTENT:",
      normalizedFileEvidence || "(empty)",
    ].join("\n");


      return {

        source:
          "BICANH",

        question:
          request.question,

        answer:
          contentText,

        references: [
          "GET_CONTENT",
          "src/core/bicanh/evidence/",
        ],

        grounding:
          this.groundingBuilder.build([
            {
              kind: "FILE",
              reference:
                "GET_CONTENT",
              description:
                "Bí Cảnh live evidence content capability",
            },
            {
              kind: "FILE",
              reference:
                "src/core/bicanh/evidence/",
              description:
                "Bí Cảnh evidence pipeline",
            },
          ]),

        createdAt:
          new Date().toISOString(),

      };

    }


    /*
     * Các consultation thông thường
     * vẫn đi qua knowledge resolver.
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
              kind: "FILE",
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
