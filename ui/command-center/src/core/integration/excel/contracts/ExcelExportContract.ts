export interface ExcelExportRequest<T = unknown> {
  source: string;
  data: T[];
}

export interface ExcelExportResult {
  success: boolean;
  output: unknown;
  errors: string[];
}

export interface ExcelExportContract<T = unknown> {
  export(
    request: ExcelExportRequest<T>
  ): Promise<ExcelExportResult>;
}