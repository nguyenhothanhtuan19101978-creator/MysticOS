
import ExcelJS from "exceljs";

import { ExcelEngine } from "./ExcelEngine";
import type {
  ExcelImportContract,
  ExcelImportRequest,
  ExcelImportResult,
} from "./contracts/ExcelImportContract";

function isWorkbook(value: unknown): value is ExcelJS.Workbook {
  return (
    typeof value === "object" &&
    value !== null &&
    Array.isArray((value as ExcelJS.Workbook).worksheets) &&
    typeof (value as ExcelJS.Workbook).getWorksheet === "function"
  );
}

function cellToValue(value: unknown): unknown {
  if (typeof value !== "object" || value === null) {
    return value;
  }

  const cell = value as {
    text?: unknown;
    result?: unknown;
    richText?: Array<{ text?: string }>;
  };

  if (typeof cell.result !== "undefined") {
    return cell.result;
  }

  if (Array.isArray(cell.richText)) {
    return cell.richText.map((part) => part.text ?? "").join("");
  }

  if (typeof cell.text === "string") {
    return cell.text;
  }

  return value;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function createImportFailure<T>(
  source: string,
  stage: "read" | "import",
  error: unknown
): ExcelImportResult<T> {
  const sourceLabel = source ? ` (${source})` : "";
  const action = stage === "read" ? "Unable to read workbook" : "Unable to import workbook";

  return {
    success: false,
    records: [],
    errors: [`${action}${sourceLabel}: ${getErrorMessage(error)}`],
  };
}

function setRecordValue(
  record: Record<string, unknown>,
  key: string,
  value: unknown
): void {
  Object.defineProperty(record, key, {
    value,
    enumerable: true,
    configurable: true,
    writable: true,
  });
}

export class ExcelImporter<T = unknown>
  implements ExcelImportContract<T>
{
  private readonly engine: ExcelEngine;

  constructor(engine: ExcelEngine = new ExcelEngine()) {
    this.engine = engine;
  }

  async import(
    request: ExcelImportRequest
  ): Promise<ExcelImportResult<T>> {
    let workbook: ExcelJS.Workbook;

    try {
      if (isWorkbook(request.workbook)) {
        workbook = request.workbook;
      } else {
        try {
          workbook = await this.engine.read(request.workbook);
        } catch (error) {
          return createImportFailure<T>(request.source, "read", error);
        }
      }

      const worksheet = request.worksheetName
        ? workbook.getWorksheet(request.worksheetName)
        : workbook.worksheets[0];

      if (!worksheet) {
        return {
          success: false,
          records: [],
          errors: [
            request.worksheetName
              ? `Worksheet not found: ${request.worksheetName}`
              : "Workbook does not contain a worksheet",
          ],
        };
      }

      const headerRowNumber = request.headerRow ?? 1;

      if (!Number.isInteger(headerRowNumber) || headerRowNumber < 1) {
        return {
          success: false,
          records: [],
          errors: ["Header row must be a positive integer"],
        };
      }

      const headerRow = worksheet.getRow(headerRowNumber);
      const headers = new Map<number, string>();
      const seen = new Set<string>();
      const errors: string[] = [];

      for (
        let column = 1;
        column <= headerRow.cellCount;
        column += 1
      ) {
        const header = String(
          cellToValue(headerRow.getCell(column).value) ?? ""
        ).trim();

        if (!header) continue;

        if (seen.has(header)) {
          errors.push(`Duplicate column header: ${header}`);
        }

        seen.add(header);
        headers.set(column, header);
      }

      if (errors.length > 0) {
        return { success: false, records: [], errors };
      }

      if (headers.size === 0) {
        return {
          success: false,
          records: [],
          errors: ["Worksheet header row is empty"],
        };
      }

      const records: T[] = [];

      worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
        if (rowNumber <= headerRowNumber) return;

        const record: Record<string, unknown> = {};
        let hasValue = false;

        for (const [column, header] of headers) {
          const value = cellToValue(row.getCell(column).value);

          if (
            value !== null &&
            typeof value !== "undefined" &&
            value !== ""
          ) {
            hasValue = true;
          }

          setRecordValue(record, header, value ?? null);
        }

        if (hasValue) {
          records.push(record as T);
        }
      });

      return { success: true, records, errors: [] };
    } catch (error) {
      return createImportFailure<T>(request.source, "import", error);
    }
  }
}
