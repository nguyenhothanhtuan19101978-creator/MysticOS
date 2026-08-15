export class OperationalWorkbookKnowledgeAdapter {


    ingest(
        data:any
    ){

        return {

            knowledgeType:
            "OPERATIONAL_WORKBOOK",

            evidence:
            data

        };

    }


}
