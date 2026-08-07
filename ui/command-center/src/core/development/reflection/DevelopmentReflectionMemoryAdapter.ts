import type { DevelopmentSelfAssessmentResult } from "./DevelopmentSelfAssessmentEngine";

export interface DevelopmentReflectionMemoryRecord {
  id: string;
  timestamp: number;
  assessment: DevelopmentSelfAssessmentResult;
}

export class DevelopmentReflectionMemoryAdapter {
  private records: DevelopmentReflectionMemoryRecord[] = [];

  store(
    assessment: DevelopmentSelfAssessmentResult
  ): DevelopmentReflectionMemoryRecord {
    const record: DevelopmentReflectionMemoryRecord = {
      id: `reflection-${Date.now()}`,
      timestamp: Date.now(),
      assessment,
    };

    this.records.push(record);

    return record;
  }

  getHistory(): DevelopmentReflectionMemoryRecord[] {
    return [...this.records];
  }

  latest(): DevelopmentReflectionMemoryRecord | undefined {
    return this.records.at(-1);
  }

  clear(): void {
    this.records = [];
  }
}