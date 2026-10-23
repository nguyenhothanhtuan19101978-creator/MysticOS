export interface ExcelDomainPayload {
  domain: string;
  records: Array<Record<string, unknown>>;
}


export interface ExcelDomainAdapterResult {
  success: boolean;
  domain: string;
  processedRecords: number;
  errors: string[];
}


export interface ExcelDomainAdapterContract {

  import(
    payload: ExcelDomainPayload
  ): Promise<ExcelDomainAdapterResult>;


  export(
    domain: string
  ): Promise<ExcelDomainPayload>;

}