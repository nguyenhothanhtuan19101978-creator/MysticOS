Write-Host ""
Write-Host "=== MCK-OPERATION-AGENT-036 ==="
Write-Host "Operational Agent Worksheet Semantic Interpretation Layer"
Write-Host ""

$root = "src/core/agents/operations/worksheet/semantic"

New-Item `
    -ItemType Directory `
    -Force `
    -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Semantic Field Contract"

@"
export interface OperationalWorksheetSemanticField {

    sourceColumn:string;

    semanticType:
        | "TIME"
        | "VEHICLE"
        | "DRIVER"
        | "PHONE"
        | "ROUTE"
        | "UNKNOWN";

}
"@ | Out-File `
    "$root/OperationalWorksheetSemanticField.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Semantic Fact Contract"

@"
export interface OperationalWorksheetSemanticFact {

    factId:string;

    field:string;

    semanticType:string;

    value:string;

}
"@ | Out-File `
    "$root/OperationalWorksheetSemanticFact.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Semantic Context Contract"

@"
import type {
    OperationalWorksheetSemanticFact
} from "./OperationalWorksheetSemanticFact";

export interface OperationalWorksheetSemanticContext {

    agentId:string;

    worksheetName:string;

    facts:OperationalWorksheetSemanticFact[];

}
"@ | Out-File `
    "$root/OperationalWorksheetSemanticContext.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Semantic Interpreter"

@"
import type {
    OperationalWorksheetSemanticFact
} from "./OperationalWorksheetSemanticFact";

export class OperationalWorksheetSemanticInterpreter {

    interpret(
        agentId:string,
        worksheetName:string,
        record:Record<string,string>
    ):OperationalWorksheetSemanticFact[] {

        return Object.entries(record).map(
            ([field,value],index) => ({

                factId:
                    "semantic-"+Date.now()+"-"+index,

                field,

                semanticType:
                    this.resolveType(field),

                value

            })
        );

    }

    private resolveType(
        field:string
    ):string {

        const normalized =
            field.trim().toUpperCase();

        if (
            normalized.includes("GXB") ||
            normalized.includes("GIỜ")
        ) {
            return "TIME";
        }

        if (
            normalized.includes("XE")
        ) {
            return "VEHICLE";
        }

        if (
            normalized.includes("LÁI XE") ||
            normalized.includes("TAI XE") ||
            normalized.includes("TÀI XẾ")
        ) {
            return "DRIVER";
        }

        if (
            normalized.includes("ĐIỆN THOẠI") ||
            normalized.includes("PHONE")
        ) {
            return "PHONE";
        }

        if (
            normalized.includes("TUYẾN") ||
            normalized.includes("ROUTE")
        ) {
            return "ROUTE";
        }

        return "UNKNOWN";

    }

}
"@ | Out-File `
    "$root/OperationalWorksheetSemanticInterpreter.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Semantic Interpretation Test"

@"
import {
    OperationalWorksheetSemanticInterpreter
} from "../OperationalWorksheetSemanticInterpreter";

export function OperationalWorksheetSemanticInterpreterTest(){

    const interpreter =
        new OperationalWorksheetSemanticInterpreter();

    const facts =
        interpreter.interpret(

            "MYSTICOS-AGENT-OPERATION-001",

            "BAO_LOC",

            {
                "GXB":"06:00",
                "SỐ XE":"50H28132",
                "TÊN LÁI XE":"Nguyễn Văn Đức",
                "ĐIỆN THOẠI":"0972728879",
                "TUYẾN":"ĐÀ LẠT - BẢO LỘC",
                "GHI CHÚ":"TEST"
            }

        );

    const time =
        facts.find(
            fact => fact.field === "GXB"
        );

    if (
        time?.semanticType !== "TIME"
    ) {
        throw new Error(
            "GXB semantic interpretation failed"
        );
    }

    const vehicle =
        facts.find(
            fact => fact.field === "SỐ XE"
        );

    if (
        vehicle?.semanticType !== "VEHICLE"
    ) {
        throw new Error(
            "Vehicle semantic interpretation failed"
        );
    }

    const driver =
        facts.find(
            fact => fact.field === "TÊN LÁI XE"
        );

    if (
        driver?.semanticType !== "DRIVER"
    ) {
        throw new Error(
            "Driver semantic interpretation failed"
        );
    }

    const phone =
        facts.find(
            fact => fact.field === "ĐIỆN THOẠI"
        );

    if (
        phone?.semanticType !== "PHONE"
    ) {
        throw new Error(
            "Phone semantic interpretation failed"
        );
    }

    const route =
        facts.find(
            fact => fact.field === "TUYẾN"
        );

    if (
        route?.semanticType !== "ROUTE"
    ) {
        throw new Error(
            "Route semantic interpretation failed"
        );
    }

    const unknown =
        facts.find(
            fact => fact.field === "GHI CHÚ"
        );

    if (
        unknown?.semanticType !== "UNKNOWN"
    ) {
        throw new Error(
            "Unknown semantic field handling failed"
        );
    }

    if (
        facts.length !== 6
    ) {
        throw new Error(
            "Semantic fact count invalid"
        );
    }

    return
        "Operational Worksheet Semantic Interpretation PASS";

}
"@ | Out-File `
    "$root/tests/OperationalWorksheetSemanticInterpreter.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-AGENT-036 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-AGENT-036 Complete"
Write-Host ""