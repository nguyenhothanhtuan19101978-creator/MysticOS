# ============================================================
# MCK-OPERATION-002.2
# Operational Anomaly Intelligence
# MysticOS Automation Script
# ============================================================

$ErrorActionPreference = "Stop"


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-002.2"
Write-Host " Operational Anomaly Intelligence"
Write-Host "=============================================="
Write-Host ""


# ------------------------------------------------------------
# Paths
# ------------------------------------------------------------

$base = "src/core/operation/reality"

$contracts = "$base/contracts"
$engine    = "$base/engine"
$tests     = "$base/tests"

$evidence = "tools/evidence"



# ------------------------------------------------------------
# Create folders
# ------------------------------------------------------------

Write-Host "[1/5] Create folders"


$folders = @(
    $contracts,
    $engine,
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
# Operational Anomaly Contract
# ------------------------------------------------------------

Write-Host "[2/5] Create Anomaly Contract"


$contract = @"
export type OperationalAnomalySeverity =
    | "LOW"
    | "MEDIUM"
    | "HIGH";


export type OperationalAnomalyType =
    | "DEPARTURE_DELAY"
    | "UNEXPECTED_ROUTE_CHANGE"
    | "ASSIGNMENT_ANOMALY"
    | "FREQUENCY_CHANGE"
    | "UNKNOWN";



export interface OperationalAnomaly {


    anomalyId:string;


    routeId:string;


    type:
        OperationalAnomalyType;


    severity:
        OperationalAnomalySeverity;


    description:string;


    confidence:number;


    evidence:string;


    detectedAt:string;

}
"@


Set-Content `
-Encoding UTF8 `
-Path "$contracts/OperationalAnomalyContract.ts" `
-Value $contract



# ------------------------------------------------------------
# Operational Anomaly Engine
# ------------------------------------------------------------

Write-Host "[3/5] Create Anomaly Engine"


$engineCode = @"
import {
 OperationalAnomaly
}
from "../contracts/OperationalAnomalyContract";



export class OperationalAnomalyEngine {



 detectDepartureDeviation(
    routeId:string,
    expected:string,
    actual:string
 )
 : OperationalAnomaly | null {



    if(expected !== actual){


        return {

            anomalyId:
            "ANOMALY-DEPARTURE-001",


            routeId,


            type:
            "DEPARTURE_DELAY",


            severity:
            "MEDIUM",


            description:
            "Departure time deviation detected",


            confidence:
            0.85,


            evidence:
            \`Expected \${expected}, Observed \${actual}\`,


            detectedAt:
            new Date().toISOString()

        };

    }



    return null;

 }


}
"@


Set-Content `
-Encoding UTF8 `
-Path "$engine/OperationalAnomalyEngine.ts" `
-Value $engineCode



# ------------------------------------------------------------
# Vitest
# ------------------------------------------------------------

Write-Host "[4/5] Create Test"


$test = @"
import {
 describe,
 it,
 expect
}
from "vitest";


import {
 OperationalAnomalyEngine
}
from "../OperationalAnomalyEngine";



describe(
"MCK-OPERATION-002.2 Operational Anomaly Intelligence",
()=>{


it(
"detect departure deviation",
()=>{


const engine =
new OperationalAnomalyEngine();



const result =
engine.detectDepartureDeviation(
"MST-03",
"05:20",
"06:00"
);



expect(result)
.not
.toBeNull();



expect(result?.type)
.toBe("DEPARTURE_DELAY");


});


});
"@


Set-Content `
-Encoding UTF8 `
-Path "$tests/OperationalAnomalyEngine.test.ts" `
-Value $test



# ------------------------------------------------------------
# Evidence
# ------------------------------------------------------------

Write-Host "[5/5] Create Evidence"


$evidenceJson = @"
{
  "milestone":
  "MCK-OPERATION-002.2",

  "name":
  "Operational Anomaly Intelligence",

  "layer":
  "Operational Reality Intelligence",

  "status":
  "IMPLEMENTED",

  "governance":
  "OBSERVE_ANALYZE_REPORT",

  "mutation":
  false,

  "test":
  "PENDING"
}
"@


Set-Content `
-Encoding UTF8 `
-Path "$evidence/mck-operation-002-2-anomaly-intelligence.json" `
-Value $evidenceJson



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-002.2 MATERIALIZED SUCCESS"
Write-Host "=============================================="
Write-Host ""