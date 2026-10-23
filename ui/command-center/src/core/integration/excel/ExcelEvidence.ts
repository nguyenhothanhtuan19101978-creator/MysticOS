export type ExcelOperationType =
  | "IMPORT"
  | "EXPORT";

export interface ExcelEvidenceRecord {
  operation: ExcelOperationType;
  source: string;
  success: boolean;
  timestamp: string;
  recordsProcessed: number;
  errors: string[];
}

export class ExcelEvidence {
  create(
    operation: ExcelOperationType,
    source: string,
    success: boolean,
    recordsProcessed: number,
    errors: string[] = []
  ): ExcelEvidenceRecord {
    return {
      operation,
      source,
      success,
      timestamp: new Date().toISOString(),
      recordsProcessed,
      errors,
    };
  }
}