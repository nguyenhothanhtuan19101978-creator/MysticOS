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

export class BicanhConsultationGateway {
  private readonly resolver =
    new BicanhConsultationKnowledgeResolver();

  private readonly groundingBuilder =
    new ConsultationEvidenceGroundingBuilder();

  consult(
    request: BicanhConsultationRequest,
  ): BicanhConsultationResponse {
    const normalized =
      request.question.toLowerCase();

    /*
     * Council → Bí Cảnh → GET_CONTENT
     *
     * Khi Hội đồng yêu cầu evidence/content,
     * Bí Cảnh không tự dựng lại nội dung.
     *
     * Nó sử dụng Communication QueryBus để gọi
     * capability GET_CONTENT đã được boot.
     */
    if (
      request.kind === "EVIDENCE" ||
      normalized.includes("evidence") ||
      normalized.includes("content") ||
      normalized.includes("nội dung") ||
      normalized.includes("bằng chứng")
    ) {
      const content =
        queryBus.execute({
          name: "GET_CONTENT",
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
        source: "BICANH",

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
     * Các câu hỏi consultation thông thường
     * vẫn đi qua knowledge resolver hiện hữu.
     */
    const result =
      this.resolver.resolve(
        request.question,
        request.kind,
      );

    return {
      source: "BICANH",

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