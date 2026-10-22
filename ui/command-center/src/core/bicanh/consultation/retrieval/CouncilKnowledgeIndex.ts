import type { CouncilDecisionMemoryRecord } from "../memory/CouncilDecisionMemoryContract";

export class CouncilKnowledgeIndex {
  private records: CouncilDecisionMemoryRecord[] = [];

  add(record: CouncilDecisionMemoryRecord) {
    this.records.push(record);
  }

  search(keyword: string) {
    const normalized = keyword.toLowerCase();

    return this.records.filter(
      (record) =>
        record.question.toLowerCase().includes(normalized) ||
        record.answer.toLowerCase().includes(normalized) ||
        record.evidence.some((item) => item.toLowerCase().includes(normalized)),
    );
  }
}
