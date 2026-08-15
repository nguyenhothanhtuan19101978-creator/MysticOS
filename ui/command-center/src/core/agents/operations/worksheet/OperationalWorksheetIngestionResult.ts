import type {
    OperationalWorksheetRecord
} from "./OperationalWorksheetRecord";

export interface OperationalWorksheetIngestionResult {

    agentId:string;

    workbookId:string;

    worksheetName:string;

    records:OperationalWorksheetRecord[];

    recordCount:number;

    status:
        | "INGESTED"
        | "EMPTY"
        | "REJECTED";

}
