import type ExcelJS from "exceljs";

import type { ExcelBinarySource } from "../ExcelEngine";

export interface ExcelImportRequest {
  /** Original file name or source label, retained for caller context. */
  source: string;
  /** A loaded workbook or browser-readable XLSX binary source. */
  workbook: ExcelJS.Workbook | ExcelBinarySource;
  worksheetName?: string;
  headerRow?: number;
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