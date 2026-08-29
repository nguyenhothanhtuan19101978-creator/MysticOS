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
     * Council â†’ BÃ­ Cáº£nh â†’ GET_DASHBOARD_SNAPSHOT
     *
     * Há»™i Ä‘á»“ng yÃªu cáº§u ná»™i dung dashboard live.
     */
    if (
      normalized.includes("dashboard") ||
      normalized.includes("báº£ng Ä‘iá»u khiá»ƒn") ||
      normalized.includes("báº£ng Ä‘iá»u khiá»ƒn hiá»‡n táº¡i") ||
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
            "BÃ­ Cáº£nh khÃ´ng thá»ƒ cung cáº¥p dashboard snapshot.",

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
                  "BÃ­ Cáº£nh live dashboard snapshot capability",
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
                "BÃ­ Cáº£nh live dashboard snapshot capability",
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
 * COUNCIL â†’ BÃ Cáº¢NH â†’ GET_EVIDENCE_BUNDLE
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
 *        â†“
 *   Bicanh Consultation
 *        â†“
 *   GET_EVIDENCE_BUNDLE
 * ============================================================
 */

if (
  request.kind === "EVIDENCE" ||
  normalized.includes("evidence") ||
  normalized.includes("content") ||
  normalized.includes("ná»™i dung") ||
  normalized.includes("báº±ng chá»©ng")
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
        "BÃ­ Cáº£nh khÃ´ng thá»ƒ cung cáº¥p Evidence Bundle.",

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
              "BÃ­ Cáº£nh live Council Evidence Bundle capability",
          },
        ]),

      createdAt:
        new Date().toISOString(),

    };

  }


  const evidenceBundle =
  bundle as CouncilBicanhEvidenceBundle;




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
            "BÃ­ Cáº£nh live Council Evidence Bundle capability",
        },
        {
          kind:
            "FILE",

          reference:
            "GET_CONTENT",

          description:
            "BÃ­ Cáº£nh live evidence content source",
        },
        {
          kind:
            "FILE",

          reference:
            "GET_RUNTIME",

          description:
            "BÃ­ Cáº£nh runtime evidence source",
        },
        {
          kind:
            "FILE",

          reference:
            "GET_FILE_EVIDENCE",

          description:
            "BÃ­ Cáº£nh file evidence retrieval source",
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
        typeof content === "string"
          ? content
          : JSON.stringify(
              content,
              null,
              2,
            );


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
                "BÃ­ Cáº£nh live evidence content capability",
            },
            {
              kind: "FILE",
              reference:
                "src/core/bicanh/evidence/",
              description:
                "BÃ­ Cáº£nh evidence pipeline",
            },
          ]),

        createdAt:
          new Date().toISOString(),

      };

    }


    /*
     * CÃ¡c consultation thÃ´ng thÆ°á»ng
     * váº«n Ä‘i qua knowledge resolver.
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
                "BÃ­ Cáº£nh operational reference",
            }),
          ),
        ),

      createdAt:
        new Date().toISOString(),

    };

  }

}
