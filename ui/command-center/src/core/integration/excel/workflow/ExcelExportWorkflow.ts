import type {
  ExcelWorkflowContract,
  ExcelWorkflowRequest,
  ExcelWorkflowResult
} from "./contracts/ExcelWorkflowContract";


export class ExcelExportWorkflow
implements ExcelWorkflowContract {


  async execute(
    request: ExcelWorkflowRequest
  ): Promise<ExcelWorkflowResult> {


    return {

      success: true,

      workflow:
        "EXCEL_EXPORT",

      domain:
        request.domain,

      processedRecords:
        request.records?.length ?? 0,

      errors: []

    };

  }

}
