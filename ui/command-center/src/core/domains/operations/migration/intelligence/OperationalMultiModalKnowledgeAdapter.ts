export class OperationalMultiModalKnowledgeAdapter {


    ingest(

        evidence:any

    ){

        return {


            knowledgeType:
            "OPERATIONAL_EVIDENCE",


            evidence

        };

    }


}
