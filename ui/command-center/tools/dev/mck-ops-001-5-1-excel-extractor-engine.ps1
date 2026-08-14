Write-Host "=== MCK-OPS-001.5.1 ==="
Write-Host "Excel Extractor Engine"


$root="src/core/domains/operations/migration/extractor"


$folders=@(
"$root/contracts",
"$root/readers",
"$root/extractors",
"$root/reports",
"$root/tests"
)


foreach($folder in $folders){
    New-Item `
    -ItemType Directory `
    -Force `
    $folder | Out-Null
}


Write-Host "[1/6] Excel extractor contracts"


@"
export interface ExcelSheetMetadata {

    name:string;

    rows:number;

    columns:number;

    headers:string[];

}


export interface ExcelAnalysisReport {

    fileName:string;

    sheets:
        ExcelSheetMetadata[];

    createdAt:number;

}
"@ | Out-File `
"$root/contracts/ExcelExtractorContract.ts" `
-Encoding utf8



Write-Host "[2/6] Workbook reader contract"


@"
export interface WorkbookReader {

    read(
        filePath:string
    ):unknown;

}
"@ | Out-File `
"$root/readers/WorkbookReader.ts" `
-Encoding utf8



Write-Host "[3/6] Operational extraction contracts"


@"
export interface RawOperationalRecord {

    sourceSheet:string;

    rowNumber:number;

    data:
        Record<string,unknown>;

}
"@ | Out-File `
"$root/extractors/RawOperationalRecord.ts" `
-Encoding utf8



Write-Host "[4/6] Extraction report layer"


@"
export interface ExtractionReport {

    entity:string;

    records:number;

    source:string;

}
"@ | Out-File `
"$root/reports/ExtractionReport.ts" `
-Encoding utf8



Write-Host "[5/6] TypeScript validation"

npx tsc --noEmit



Write-Host "[6/6] Build validation"

npm run build


Write-Host "=== MCK-OPS-001.5.1 COMPLETE ==="