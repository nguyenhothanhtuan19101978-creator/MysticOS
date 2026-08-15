import { OperationalMultiModalKnowledgeAdapter }
from "../intelligence/OperationalMultiModalKnowledgeAdapter";


export function OperationalMultiModalKnowledgeTest(){


const adapter =
new OperationalMultiModalKnowledgeAdapter();


const result =
adapter.ingest({

type:
"WORKBOOK"

});


if(
result.knowledgeType !==
"OPERATIONAL_EVIDENCE"

){

throw new Error(
"Operational multimodal ingestion failed"
);

}


return
"Operational Multi Modal Knowledge PASS";


}
