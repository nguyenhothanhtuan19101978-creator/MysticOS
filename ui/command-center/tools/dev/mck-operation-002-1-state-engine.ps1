# ============================================================
# MCK-OPERATION-002.1
# Operational Reality State Engine
# MysticOS Automation
# ============================================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-002.1"
Write-Host " Operational Reality State Engine"
Write-Host "=============================================="
Write-Host ""


$root = Get-Location


$base = "src/core/operation/reality"

$contracts = "$base/contracts"
$engine    = "$base/engine"
$signals   = "$base/signals"
$tests     = "$base/tests"

$evidence = "tools/evidence"



# ------------------------------------------------------------
# Create folders
# ------------------------------------------------------------

Write-Host "[1/6] Create folders"


$folders = @(
    $contracts,
    $engine,
    $signals,
    $tests,
    $evidence
)


foreach($folder in $folders){

    New-Item `
    -ItemType Directory `
    -Force `
    -Path $folder | Out-Null

}



# ------------------------------------------------------------
# Contract
# ------------------------------------------------------------

Write-Host "[2/6] Create Contract"


$contract = @"
export type OperationalRealityStatus =
    | "STABLE"
    | "CHANGING"
    | "DEGRADED"
    | "UNKNOWN";


export interface OperationalRealityState {

    routeId:string;

    currentState:
        OperationalRealityStatus;


    scheduleHealth:number;

    assignmentHealth:number;

    patternConfidence:number;

    observedAt:string;
}
"@


Set-Content `
-Encoding UTF8 `
-Path "$contracts/OperationalRealityStateContract.ts" `
-Value $contract



# ------------------------------------------------------------
# Engine
# ------------------------------------------------------------

Write-Host "[3/6] Create Engine"


$engineCode = @"
import {
 OperationalRealityStatus
}
from "../contracts/OperationalRealityStateContract";


export class OperationalRealityStateEngine {


 evaluate(
    scheduleHealth:number,
    assignmentHealth:number,
    patternConfidence:number
 ): OperationalRealityStatus {


    const score =
    (
        scheduleHealth +
        assignmentHealth +
        patternConfidence
    ) / 3;



    if(score >= 0.85){

        return "STABLE";

    }


    if(score >= 0.60){

        return "CHANGING";

    }


    if(score >= 0.30){

        return "DEGRADED";

    }


    return "UNKNOWN";

 }

}
"@


Set-Content `
-Encoding UTF8 `
-Path "$engine/OperationalRealityStateEngine.ts" `
-Value $engineCode



# ------------------------------------------------------------
# Signal Engine
# ------------------------------------------------------------

Write-Host "[4/6] Create Signal Engine"


$signalCode = @"
export interface OperationalSignal {


 signalType:
    | "SCHEDULE_SHIFT"
    | "VEHICLE_CHANGE"
    | "DRIVER_CHANGE"
    | "FREQUENCY_CHANGE"
    | "ANOMALY";


 severity:
    | "LOW"
    | "MEDIUM"
    | "HIGH";


 confidence:number;


 evidence:string;

}



export class OperationalSignalEngine {


 createSignal(
    type:string,
    confidence:number
 ){

    return {

        signalType:type,

        severity:
            confidence >= 0.8
            ? "LOW"
            : "MEDIUM",

        confidence,

        evidence:
        "Operational observation"

    };

 }

}
"@


Set-Content `
-Encoding UTF8 `
-Path "$signals/OperationalSignalEngine.ts" `
-Value $signalCode



# ------------------------------------------------------------
# Test
# ------------------------------------------------------------

Write-Host "[5/6] Create Test"


$testCode = @"
import {
 describe,
 it,
 expect
}
from "vitest";


import {
 OperationalRealityStateEngine
}
from "../engine/OperationalRealityStateEngine";



describe(
"MCK-OPERATION-002.1",
()=>{


it(
"detect stable operation",
()=>{


const engine =
new OperationalRealityStateEngine();



const result =
engine.evaluate(
0.95,
0.90,
0.92
);



expect(result)
.toBe("STABLE");


});


});
"@


Set-Content `
-Encoding UTF8 `
-Path "$tests/OperationalRealityStateEngineTest.ts" `
-Value $testCode



# ------------------------------------------------------------
# Evidence
# ------------------------------------------------------------

Write-Host "[6/6] Create Evidence"


$evidenceJson = @"
{
  "milestone":
  "MCK-OPERATION-002.1",

  "name":
  "Operational Reality State Engine",

  "layer":
  "Operational Reality Intelligence",

  "status":
  "IMPLEMENTED",

  "governance":
  "OBSERVE_ANALYZE_ONLY",

  "mutation":
  false,

  "test":
  "PENDING"
}
"@


Set-Content `
-Encoding UTF8 `
-Path "$evidence/mck-operation-002-1-state-engine.json" `
-Value $evidenceJson



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-002.1 MATERIALIZED SUCCESS"
Write-Host "=============================================="
Write-Host ""