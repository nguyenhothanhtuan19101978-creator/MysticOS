export interface ExcelWorkflowRequest {

  source: string;

  domain: string;

  records?: Array<Record<string, unknown>>;

}


export interface ExcelWorkflowResult {

  success: boolean;

  workflow: string;

  domain: string;

  processedRecords: number;

  errors: string[];

}


export interface ExcelWorkflowContract {

  execute(
    request: ExcelWorkflowRequest
  ): Promise<ExcelWorkflowResult>;

}