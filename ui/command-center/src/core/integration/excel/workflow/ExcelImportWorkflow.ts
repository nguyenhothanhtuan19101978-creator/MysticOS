import type {
  ExcelWorkflowContract,
  ExcelWorkflowRequest,
  ExcelWorkflowResult
} from "./contracts/ExcelWorkflowContract";


export class ExcelImportWorkflow
implements ExcelWorkflowContract {


  async execute(
    request: ExcelWorkflowRequest
  ): Promise<ExcelWorkflowResult> {

    return {

      success: true,

      workflow:
        "EXCEL_IMPORT",

      domain:
        request.domain,

      processedRecords:
        request.records?.length ?? 0,

      errors: []

    };

  }

}
