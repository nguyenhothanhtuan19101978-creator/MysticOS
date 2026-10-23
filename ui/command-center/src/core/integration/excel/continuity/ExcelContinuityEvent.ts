export type ExcelContinuityOperation =
  | "IMPORT"
  | "VALIDATE"
  | "SYNC"
  | "EXPORT";

export interface ExcelContinuityEvent {
  operation: ExcelContinuityOperation;

  source: string;

  domain?: string;

  recordsProcessed: number;

  success: boolean;

  timestamp: string;

  errors: string[];
}