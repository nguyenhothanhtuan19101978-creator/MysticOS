
import ExcelJS from "exceljs";

import { ExcelEngine } from "./ExcelEngine";
import type {
  ExcelExportContract,
  ExcelExportRequest,
  ExcelExportResult,
} from "./contracts/ExcelExportContract";

function toCellValue(
  value: unknown
): string | number | boolean | Date | null {
  if (value === null || typeof value === "undefined") {
    return null;
  }

  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean" ||
    value instanceof Date
  ) {
    return value;
  }

  return JSON.stringify(value) ?? String(value);
}

function toWorksheetName(value: string): string {
  const name = value.replace(/[\\/?*:[\]]/g, "_").slice(0, 31).trim();
  return name || "Sheet1";
}

export class ExcelExporter<T = unknown>
  implements ExcelExportContract<T>
{
  private readonly engine: ExcelEngine;

  constructor(engine: ExcelEngine = new ExcelEngine()) {
    this.engine = engine;
  }

  async export(
    request: ExcelExportRequest<T>
  ): Promise<ExcelExportResult> {
    if (!Array.isArray(request.data)) {
      return {
        success: false,
        output: null,
        errors: ["Export data must be an array"],
      };
    }

    const invalidIndex = request.data.findIndex(
      (item) =>
        typeof item !== "object" ||
        item === null ||
        Array.isArray(item)
    );

    if (invalidIndex >= 0) {
      return {
        success: false,
        output: null,
        errors: [
          `Export record at index ${invalidIndex} must be an object`,
        ],
      };
    }

    // Preserve the first-seen order of columns across all records.
    // This prevents fields appearing only in later records from being lost.
    const columns =
      request.columns ??
      Array.from(
        new Set(
          request.data.flatMap((item) =>
            Object.keys(item as Record<string, unknown>)
          )
        )
      );

    if (new Set(columns).size !== columns.length) {
      return {
        success: false,
        output: null,
        errors: ["Export columns must not contain duplicates"],
      };
    }

    try {
      const workbook = new ExcelJS.Workbook();

      const worksheet = workbook.addWorksheet(
        toWorksheetName(request.worksheetName ?? request.source)
      );

      if (columns.length > 0) {
        worksheet.addRow(columns);

        for (const item of request.data) {
          const record = item as Record<string, unknown>;

          worksheet.addRow(
            columns.map((key) => toCellValue(record[key]))
          );
        }
      }

      return {
        success: true,
        output: await this.engine.write(workbook),
        errors: [],
      };
    } catch (error) {
      return {
        success: false,
        output: null,
        errors: [
          `Unable to create XLSX workbook: ${
            error instanceof Error ? error.message : String(error)
          }`,
        ],
      };
    }
  }
}
