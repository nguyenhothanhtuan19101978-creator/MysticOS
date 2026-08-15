Write-Host ""
Write-Host "=== MCK-OPERATION-AGENT-035 ==="
Write-Host "Operational Agent Worksheet Intelligence Ingestion Layer"
Write-Host ""

$root = "src/core/agents/operations/worksheet"

New-Item `
    -ItemType Directory `
    -Force `
    -Path "$root/tests" | Out-Null

Write-Host "[1/6] Create Worksheet Descriptor Contract"

@"
export interface OperationalWorksheetDescriptor {

    workbookId:string;

    worksheetName:string;

    rowCount:number;

    columnCount:number;

}
"@ | Out-File `
    "$root/OperationalWorksheetDescriptor.ts" `
    -Encoding utf8

Write-Host "[2/6] Create Worksheet Schema Contract"

@"
export interface OperationalWorksheetSchema {

    columns:string[];

    detectedFields:string[];

}
"@ | Out-File `
    "$root/OperationalWorksheetSchema.ts" `
    -Encoding utf8

Write-Host "[3/6] Create Worksheet Record Contract"

@"
export interface OperationalWorksheetRecord {

    rowIndex:number;

    values:Record<string,string>;

}
"@ | Out-File `
    "$root/OperationalWorksheetRecord.ts" `
    -Encoding utf8

Write-Host "[4/6] Create Ingestion Result Contract"

@"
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
"@ | Out-File `
    "$root/OperationalWorksheetIngestionResult.ts" `
    -Encoding utf8

Write-Host "[5/6] Create Worksheet Ingestion Engine"

@"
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
"@ | Out-File `
    "$root/OperationalWorksheetIngestionEngine.ts" `
    -Encoding utf8

Write-Host "[6/6] Create Worksheet Ingestion Test"

@"
import {
    OperationalWorksheetIngestionEngine
} from "../OperationalWorksheetIngestionEngine";

export function OperationalWorksheetIngestionTest(){

    const engine =
        new OperationalWorksheetIngestionEngine();

    const result =
        engine.ingest(

            "MYSTICOS-AGENT-OPERATION-001",

            "WORKBOOK-OPERATION-001",

            "BAO_LOC",

            [
                "Tài",
                "GXB",
                "SỐ XE",
                "TÊN LÁI XE",
                "ĐIỆN THOẠI"
            ],

            [
                {
                    "Tài":"1",
                    "GXB":"06:00",
                    "SỐ XE":"50H28132",
                    "TÊN LÁI XE":"Nguyễn Văn Đức",
                    "ĐIỆN THOẠI":"0972728879"
                }
            ]

        );

    if (
        result.agentId !==
        "MYSTICOS-AGENT-OPERATION-001"
    ) {

        throw new Error(
            "Operational agent identity invalid"
        );

    }

    if (
        result.status !==
        "INGESTED"
    ) {

        throw new Error(
            "Worksheet ingestion failed"
        );

    }

    if (
        result.recordCount !== 1
    ) {

        throw new Error(
            "Worksheet record count invalid"
        );

    }

    if (
        result.records[0]?.values["SỐ XE"] !==
        "50H28132"
    ) {

        throw new Error(
            "Worksheet vehicle data extraction failed"
        );

    }

    const emptyResult =
        engine.ingest(

            "MYSTICOS-AGENT-OPERATION-001",

            "WORKBOOK-OPERATION-001",

            "EMPTY",

            [],

            []

        );

    if (
        emptyResult.status !==
        "EMPTY"
    ) {

        throw new Error(
            "Empty worksheet handling failed"
        );

    }

    const rejectedResult =
        engine.ingest(

            "",

            "WORKBOOK-OPERATION-001",

            "INVALID",

            [],

            [
                {
                    "field":"value"
                }
            ]

        );

    if (
        rejectedResult.status !==
        "REJECTED"
    ) {

        throw new Error(
            "Invalid worksheet handling failed"
        );

    }

    return
        "Operational Worksheet Intelligence Ingestion PASS";

}
"@ | Out-File `
    "$root/tests/OperationalWorksheetIngestion.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-AGENT-035 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-AGENT-035 Complete"
Write-Host ""