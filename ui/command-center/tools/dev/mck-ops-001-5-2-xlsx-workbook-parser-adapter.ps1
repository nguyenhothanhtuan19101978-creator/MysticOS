Write-Host "=== MCK-OPS-001.5.2 ==="
Write-Host "XLSX Workbook Parser Adapter"


$root="src/core/domains/operations/migration/xlsx"


$folders=@(
"$root/contracts",
"$root/adapter",
"$root/models",
"$root/tests"
)


foreach($folder in $folders){
    New-Item `
    -ItemType Directory `
    -Force `
    $folder | Out-Null
}


Write-Host "[1/6] XLSX parser contract"


@"
export interface XLSXWorkbook {

    fileName:string;

    sheets:
        XLSXSheet[];

}


export interface XLSXSheet {

    name:string;

    rows:
        Record<string,unknown>[];

}
"@ | Out-File `
"$root/contracts/XLSXWorkbook.ts" `
-Encoding utf8



Write-Host "[2/6] Parser adapter interface"


@"
import type {
 XLSXWorkbook
}
from "../contracts/XLSXWorkbook";


export interface XLSXParserAdapter {


 parse(
    filePath:string
 ):
 Promise<XLSXWorkbook>;


}
"@ | Out-File `
"$root/contracts/XLSXParserAdapter.ts" `
-Encoding utf8



Write-Host "[3/6] Parser implementation foundation"


@"
import type {
 XLSXParserAdapter
}
from "../contracts/XLSXParserAdapter";


import type {
 XLSXWorkbook
}
from "../contracts/XLSXWorkbook";


export class DefaultXLSXParserAdapter
implements XLSXParserAdapter {


async parse(
 filePath:string
):
Promise<XLSXWorkbook>{


return {

 fileName:filePath,

 sheets:[]

};


}


}
"@ | Out-File `
"$root/adapter/DefaultXLSXParserAdapter.ts" `
-Encoding utf8



Write-Host "[4/6] Parser evidence model"


@"
export interface XLSXParseEvidence {

 fileName:string;

 sheetCount:number;

 extractedAt:number;

}
"@ | Out-File `
"$root/models/XLSXParseEvidence.ts" `
-Encoding utf8



Write-Host "[5/6] TypeScript validation"

npx tsc --noEmit



Write-Host "[6/6] Build validation"

npm run build


Write-Host "=== MCK-OPS-001.5.2 COMPLETE ==="