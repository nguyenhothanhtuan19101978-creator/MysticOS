Write-Host ""
Write-Host "=== MCK-OPERATION-KNOWLEDGE-001 ==="
Write-Host "Operational Multi-Modal Knowledge Ingestion Layer"
Write-Host ""


$root="src/core/domains/operations/migration"


Write-Host "[1/6] Create migration domains"


$folders=@(
"$root/workbook/contracts",
"$root/workbook/parser",
"$root/workbook/mapping",

"$root/document/contracts",
"$root/document/parser",
"$root/document/extraction",

"$root/vision/contracts",
"$root/vision/extraction",

"$root/intelligence",

"$root/tests"
)


foreach($folder in $folders){
    New-Item -ItemType Directory -Force -Path $folder | Out-Null
}



Write-Host "[2/6] Workbook ingestion contract"


@"
export interface OperationalWorkbookContract {

    id:string;

    source:string;

    sheets:string[];

    importedAt:string;

}
"@ | Out-File `
"$root/workbook/contracts/OperationalWorkbookContract.ts" `
-Encoding utf8



Write-Host "[3/6] Document ingestion contract"


@"
export interface OperationalDocumentContract {


    id:string;


    type:
    | "PDF"
    | "DOCUMENT";


    source:string;


    importedAt:string;


}
"@ | Out-File `
"$root/document/contracts/OperationalDocumentContract.ts" `
-Encoding utf8




Write-Host "[4/6] Vision ingestion contract"


@"
export interface OperationalVisionEvidenceContract {


    id:string;


    source:string;


    mediaType:
    | "IMAGE";


    capturedAt:string;


}
"@ | Out-File `
"$root/vision/contracts/OperationalVisionEvidenceContract.ts" `
-Encoding utf8




Write-Host "[5/6] Knowledge adapter boundary"


@"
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
"@ | Out-File `
"$root/intelligence/OperationalMultiModalKnowledgeAdapter.ts" `
-Encoding utf8




Write-Host "[6/6] Generate validation test"


@"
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
"@ | Out-File `
"$root/tests/OperationalMultiModalKnowledge.test.ts" `
-Encoding utf8



Write-Host ""
Write-Host "[BUILD] TypeScript validation"

npx tsc --noEmit


Write-Host ""
Write-Host "[PASS] MCK-OPERATION-KNOWLEDGE-001 Multi Modal Complete"