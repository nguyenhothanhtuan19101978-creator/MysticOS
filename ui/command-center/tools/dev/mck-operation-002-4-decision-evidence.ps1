# ============================================================
# MCK-OPERATION-002.4
# Operational Decision Evidence Layer
# MysticOS Automation Script
# ============================================================

$ErrorActionPreference = "Stop"


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-002.4"
Write-Host " Operational Decision Evidence Layer"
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
# Decision Evidence Contract
# ------------------------------------------------------------

Write-Host "[2/5] Create Evidence Contract"


$contract = @'
export type DecisionEvidenceLevel =
    | "INFO"
    | "WARNING"
    | "CRITICAL";


export interface OperationalDecisionEvidence {


    evidenceId:string;


    routeId:string;


    level:
        DecisionEvidenceLevel;


    stateSnapshot:string;


    anomalyReference:string;


    forecastReference:string;


    recommendation:string;


    confidence:number;


    generatedAt:string;

}
'@


Set-Content `
-Encoding UTF8 `
-Path "$contracts/OperationalDecisionEvidenceContract.ts" `
-Value $contract



# ------------------------------------------------------------
# Decision Evidence Engine
# ------------------------------------------------------------

Write-Host "[3/5] Create Evidence Engine"


$engineCode = @'
import {
 DecisionEvidenceLevel
}
from "../contracts/OperationalDecisionEvidenceContract";


export class OperationalDecisionEvidenceEngine {



 generate(
    anomalyDetected:boolean,
    forecastStatus:string
 )
 : DecisionEvidenceLevel {



    if(
        anomalyDetected &&
        forecastStatus === "RISK"
    ){

        return "CRITICAL";

    }



    if(anomalyDetected){

        return "WARNING";

    }



    return "INFO";


 }


}
'@


Set-Content `
-Encoding UTF8 `
-Path "$engine/OperationalDecisionEvidenceEngine.ts" `
-Value $engineCode



# ------------------------------------------------------------
# Test
# ------------------------------------------------------------

Write-Host "[4/5] Create Test"


$test = @'
import {
 describe,
 it,
 expect
}
from "vitest";


import {
 OperationalDecisionEvidenceEngine
}
from "../engine/OperationalDecisionEvidenceEngine";



describe(
"MCK-OPERATION-002.4 Operational Decision Evidence Layer",
()=>{


it(
"generate critical evidence when anomaly and risk forecast exist",
()=>{


const engine =
new OperationalDecisionEvidenceEngine();



const result =
engine.generate(
true,
"RISK"
);



expect(result)
.toBe("CRITICAL");


});


});
'@


Set-Content `
-Encoding UTF8 `
-Path "$tests/OperationalDecisionEvidenceEngine.test.ts" `
-Value $test



# ------------------------------------------------------------
# Evidence
# ------------------------------------------------------------

Write-Host "[5/5] Create Evidence"


$evidenceJson = @'
{
  "milestone":
  "MCK-OPERATION-002.4",

  "name":
  "Operational Decision Evidence Layer",

  "layer":
  "Operational Reality Intelligence",

  "governance":
  "EVIDENCE_ONLY",

  "mutation":
  false,

  "status":
  "IMPLEMENTED",

  "test":
  "PENDING"
}
'@


Set-Content `
-Encoding UTF8 `
-Path "$evidence/mck-operation-002-4-decision-evidence.json" `
-Value $evidenceJson



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-002.4 MATERIALIZED SUCCESS"
Write-Host "=============================================="
Write-Host ""