import type {
  ExcelDomainAdapterContract,
  ExcelDomainPayload,
  ExcelDomainAdapterResult
} from "../contracts/ExcelDomainAdapterContract";


export class FounderExcelDomainAdapter
implements ExcelDomainAdapterContract {


  async import(
    payload: ExcelDomainPayload
  ): Promise<ExcelDomainAdapterResult> {

    return {
      success: true,
      domain: "founder",
      processedRecords:
        payload.records.length,
      errors: []
    };
  }


  async export(
    domain: string
  ): Promise<ExcelDomainPayload> {

    return {
      domain,
      records: []
    };
  }

}
