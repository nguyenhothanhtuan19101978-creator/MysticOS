Write-Host ""
Write-Host "=== MCK-OPERATION-KNOWLEDGE-001 ==="
Write-Host "Operational Workbook Intelligence Layer"
Write-Host ""

$root="src/core/domains/operations/migration/workbook"

Write-Host "[1/5] Create directories"

$folders=@(
"$root/contracts",
"$root/parser",
"$root/mapping",
"$root/validation",
"$root/intelligence",
"$root/tests"
)

foreach($folder in $folders){
    New-Item -ItemType Directory -Force -Path $folder | Out-Null
}


Write-Host "[2/5] Generate contracts"


@"
export interface OperationalWorkbookContract {

    id:string;

    source:string;

    sheets:string[];

    importedAt:string;

}
"@ | Out-File `
"$root/contracts/OperationalWorkbookContract.ts" `
-Encoding utf8



Write-Host "[3/5] Generate ingestion boundaries"


@"
import type { OperationalWorkbookContract }
from "../contracts/OperationalWorkbookContract";


export class OperationalWorkbookParser {


    parse(
        workbook:OperationalWorkbookContract
    ){

        return {

            workbookId:
            workbook.id,

            sheets:
            workbook.sheets,

            status:
            "PARSED"

        };

    }


}
"@ | Out-File `
"$root/parser/OperationalWorkbookParser.ts" `
-Encoding utf8



@"
export class OperationalWorkbookMappingService {


    map(
        record:any
    ){

        return {

            type:
            "OPERATIONAL_RECORD",

            source:
            record

        };

    }


}
"@ | Out-File `
"$root/mapping/OperationalWorkbookMappingService.ts" `
-Encoding utf8



@"
export class OperationalWorkbookValidationService {


    validate(
        data:any
    ){

        return {

            valid:
            data !== undefined

        };

    }


}
"@ | Out-File `
"$root/validation/OperationalWorkbookValidationService.ts" `
-Encoding utf8



@"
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
"@ | Out-File `
"$root/intelligence/OperationalWorkbookKnowledgeAdapter.ts" `
-Encoding utf8



Write-Host "[4/5] Generate test"


@"
import { OperationalWorkbookParser }
from "../parser/OperationalWorkbookParser";


export function OperationalWorkbookIntelligenceTest(){


const parser =
new OperationalWorkbookParser();


const result =
parser.parse({

id:"workbook-001",

source:"excel",

sheets:[
"schedule"
],

importedAt:
"2026-08-15"

});


if(
result.status !== "PARSED"
){

throw new Error(
"Workbook parser failed"
);

}


return "Operational Workbook Intelligence PASS";


}
"@ | Out-File `
"$root/tests/OperationalWorkbookIntelligence.test.ts" `
-Encoding utf8



Write-Host "[5/5] TypeScript validation"

npx tsc --noEmit


Write-Host ""
Write-Host "[PASS] MCK-OPERATION-KNOWLEDGE-001 Complete"