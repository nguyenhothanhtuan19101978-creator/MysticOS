import type { BicanhQuestionKind } from "./BicanhConsultationContract";

export class BicanhConsultationKnowledgeResolver {
  resolve(question: string, kind: BicanhQuestionKind) {
    const normalized = question.toLowerCase();

    if (normalized.includes("evidence") || normalized.includes("bằng chứng")) {
      return {
        answer: "Evidence được cung cấp qua Bí Cảnh Evidence pipeline.",

        references: ["src/core/bicanh/evidence/", "EvidenceContentCapture.ts"],
      };
    }

    if (normalized.includes("ở đâu") || kind === "WHERE") {
      return {
        answer: "Truy vấn vị trí capability trong core architecture.",

        references: ["src/core/bicanh/"],
      };
    }

    if (normalized.includes("làm thế nào") || kind === "HOW") {
      return {
        answer:
          "Yêu cầu đi qua Consultation Channel và được đối chiếu capability hiện hữu.",

        references: ["src/core/bicanh/consultation/"],
      };
    }

    return {
      answer:
        "Không có dữ liệu trực tiếp. Cần truy vấn thêm capability tương ứng.",

      references: [],
    };
  }
}
