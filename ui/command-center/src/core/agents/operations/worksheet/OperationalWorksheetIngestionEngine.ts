import type {
    OperationalWorksheetIngestionResult
} from "./OperationalWorksheetIngestionResult";

export class OperationalWorksheetIngestionEngine {

    ingest(
        agentId:string,
        workbookId:string,
        worksheetName:string,
        columns:string[],
        rows:Record<string,string>[]
    ):OperationalWorksheetIngestionResult {

        if (
            !agentId ||
            !workbookId ||
            !worksheetName
        ) {

            return {

                agentId,
                workbookId,
                worksheetName,
                records:[],
                recordCount:0,
                status:"REJECTED"

            };

        }

        if (rows.length === 0) {

            return {

                agentId,
                workbookId,
                worksheetName,
                records:[],
                recordCount:0,
                status:"EMPTY"

            };

        }

        const records = rows.map(
            (values,index) => ({

                rowIndex:index,

                values

            })
        );

        return {

            agentId,
            workbookId,
            worksheetName,
            records,
            recordCount:records.length,
            status:"INGESTED"

        };

    }

}
