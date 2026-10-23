import type {
  ExcelExportContract,
  ExcelExportRequest,
  ExcelExportResult,
} from "./contracts/ExcelExportContract";

export class ExcelExporter<T = unknown>
  implements ExcelExportContract<T>
{
  async export(
    request: ExcelExportRequest<T>
  ): Promise<ExcelExportResult> {
    if (!request.data) {
      return {
        success: false,
        output: null,
        errors: ["Export data is missing"],
      };
    }

    return {
      success: true,
      output: request.data,
      errors: [],
    };
  }
}
