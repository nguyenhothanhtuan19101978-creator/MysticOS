export interface ExcelExportRequest<T = unknown> {
  source: string;
  data: T[];
  worksheetName?: string;
  columns?: string[];
}

export interface ExcelExportResult {
  success: boolean;
  /** XLSX file bytes when successful; null when export fails. */
  output: Uint8Array | null;
  errors: string[];
}

export interface ExcelExportContract<T = unknown> {
  export(
    request: ExcelExportRequest<T>
  ): Promise<ExcelExportResult>;
}