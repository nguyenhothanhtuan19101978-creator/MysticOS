import { stat } from "node:fs/promises";
import ExcelJS from "exceljs";

export interface CsdlLookupRequest {
  readonly sheetName: string;
  readonly range: string;
  readonly lookupValue: string | number | boolean;
  readonly columnIndex: number;
}

export interface CsdlLookupResult {
  readonly found: boolean;
  readonly value: unknown;
  readonly sourceRevision: string;
}

interface CachedWorkbook {
  readonly workbook: ExcelJS.Workbook;
  readonly revision: string;
}

const CELL_RANGE = /^\$?([A-Z]{1,3})\$?(\d+):\$?([A-Z]{1,3})\$?(\d+)$/i;

function columnNumber(label: string): number {
  let result = 0;
  for (const character of label.toUpperCase()) {
    result = result * 26 + character.charCodeAt(0) - 64;
  }
  return result;
}

function normalize(value: unknown): string | number | boolean | null {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "object") {
    if ("result" in value) return normalize(value.result);
    if ("text" in value && typeof value.text === "string") return value.text;
    if ("richText" in value && Array.isArray(value.richText)) {
      return value.richText.map((part) => part.text).join("");
    }
    return null;
  }
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return value;
  return String(value);
}

function validateRequest(request: CsdlLookupRequest): {
  startColumn: number;
  startRow: number;
  endColumn: number;
  endRow: number;
} {
  if (!request || typeof request !== "object") throw new Error("Invalid lookup request");
  if (request.sheetName !== "CSDL") throw new Error("Only the CSDL worksheet alias is allowed");
  if (typeof request.range !== "string" || request.range.length > 32) {
    throw new Error("Invalid lookup range");
  }
  const match = CELL_RANGE.exec(request.range);
  if (!match) throw new Error("Lookup range must be a bounded A1 range");
  const startColumn = columnNumber(match[1]);
  const startRow = Number(match[2]);
  const endColumn = columnNumber(match[3]);
  const endRow = Number(match[4]);
  if (
    startRow < 1 || endRow < startRow || endRow > 1_048_576 || endRow - startRow > 20_000 ||
    startColumn < 1 || endColumn < startColumn || endColumn > 16_384 || endColumn - startColumn > 255
  ) throw new Error("Lookup range exceeds allowed bounds");
  if (
    !Number.isInteger(request.columnIndex) ||
    request.columnIndex < 1 ||
    request.columnIndex > endColumn - startColumn + 1
  ) throw new Error("VLOOKUP column index is out of range");
  if (
    !["string", "number", "boolean"].includes(typeof request.lookupValue) ||
    (typeof request.lookupValue === "string" && request.lookupValue.length > 512) ||
    (typeof request.lookupValue === "number" && !Number.isFinite(request.lookupValue))
  ) throw new Error("Invalid lookup value");
  return { startColumn, startRow, endColumn, endRow };
}

export class CsdlWorkbookReader {
  private cached: CachedWorkbook | null = null;
  private readonly filePath: string;
  private readonly physicalSheetName: string;

  constructor(options: { filePath: string; physicalSheetName?: string }) {
    if (!options.filePath.trim()) throw new Error("CSDL workbook path is required");
    this.filePath = options.filePath;
    this.physicalSheetName = options.physicalSheetName?.trim() || "CSDL";
  }

  async initialize(): Promise<void> {
    const { workbook } = await this.loadWorkbook();
    if (!workbook.getWorksheet(this.physicalSheetName)) {
      throw new Error("Configured CSDL worksheet was not found");
    }
  }

  async lookup(request: CsdlLookupRequest): Promise<CsdlLookupResult> {
    const bounds = validateRequest(request);
    const { workbook, revision } = await this.loadWorkbook();
    const worksheet = workbook.getWorksheet(this.physicalSheetName);
    if (!worksheet) throw new Error("Configured CSDL worksheet was not found");

    const keyColumn = bounds.startColumn;
    const resultColumn = bounds.startColumn + request.columnIndex - 1;
    const wanted = normalize(request.lookupValue);

    for (let row = bounds.startRow; row <= bounds.endRow; row += 1) {
      const candidate = normalize(worksheet.getCell(row, keyColumn).value);
      if (candidate === wanted) {
        return {
          found: true,
          value: normalize(worksheet.getCell(row, resultColumn).value),
          sourceRevision: revision,
        };
      }
    }
    return { found: false, value: null, sourceRevision: revision };
  }

  private async loadWorkbook(): Promise<CachedWorkbook> {
    const metadata = await stat(this.filePath);
    if (!metadata.isFile()) throw new Error("Configured CSDL path is not a file");
    const revision = `${metadata.size}:${metadata.mtimeMs}`;
    if (this.cached?.revision === revision) return this.cached;

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(this.filePath);
    const loaded: CachedWorkbook = { workbook, revision };
    this.cached = loaded;
    return loaded;
  }
}
