import type {
  ExcelImportContract,
  ExcelImportRequest,
  ExcelImportResult,
} from "./contracts/ExcelImportContract";

export class ExcelImporter<T = unknown>
  implements ExcelImportContract<T>
{
  async import(
    request: ExcelImportRequest
  ): Promise<ExcelImportResult<T>> {
    if (!request.workbook) {
      return {
        success: false,
        records: [],
        errors: ["Workbook source is missing"],
      };
    }

    return {
      success: true,
      records: [],
      errors: [],
    };
  }
}
