export interface ExcelImportRequest {
  source: string;
  workbook: unknown;
}

export interface ExcelImportResult<T = unknown> {
  success: boolean;
  records: T[];
  errors: string[];
}

export interface ExcelImportContract<T = unknown> {
  import(
    request: ExcelImportRequest
  ): Promise<ExcelImportResult<T>>;
}