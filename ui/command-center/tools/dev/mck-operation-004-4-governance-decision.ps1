# ============================================================
# MCK-OPERATION-004.4
# Operational Governance Decision Layer
# MysticOS Automation Script
# ============================================================

$ErrorActionPreference = "Stop"


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-004.4"
Write-Host " Operational Governance Decision Layer"
Write-Host "=============================================="
Write-Host ""


# ------------------------------------------------------------
# Paths
# ------------------------------------------------------------

$base = "src/core/operation/reality/optimization/governance"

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
# Governance Contract
# ------------------------------------------------------------

Write-Host "[2/5] Create Governance Contract"


$contract = @'
export interface OperationalGovernanceDecision {


    decisionId:string;


    routeId:string;


    decision:string;


    reason:string;


    requiresHumanApproval:boolean;


}


export type GovernanceDecisionType =

    | "ALLOW"

    | "REVIEW"

    | "REJECT";
'@


Set-Content `
-Encoding UTF8 `
-Path "$contracts/OperationalGovernanceDecisionContract.ts" `
-Value $contract



# ------------------------------------------------------------
# Governance Decision Engine
# ------------------------------------------------------------

Write-Host "[3/5] Create Governance Engine"


$engineCode = @'
import {
 OperationalGovernanceDecision
}
from "../contracts/OperationalGovernanceDecisionContract";



export class OperationalGovernanceDecisionEngine {



 evaluate(
    input:
    {
        routeId:string;

        confidence:number;

        evidence:string[];

    }
 )
 :
 OperationalGovernanceDecision
 {



    const validEvidence =
    input.evidence.length > 0;



    const allow =
    input.confidence >= 0.8
    &&
    validEvidence;



    return {


        decisionId:
        `${input.routeId}-DECISION-001`,


        routeId:
        input.routeId,


        decision:
        allow
        ?
        "ALLOW"
        :
        "REVIEW",


        reason:
        allow
        ?
        "Evidence sufficient"
        :
        "Additional review required",


        requiresHumanApproval:
        true


    };


 }



}
'@


Set-Content `
-Encoding UTF8 `
-Path "$engine/OperationalGovernanceDecisionEngine.ts" `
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
 OperationalGovernanceDecisionEngine
}
from "../engine/OperationalGovernanceDecisionEngine";



describe(
"MCK-OPERATION-004.4 Operational Governance Decision Layer",
()=>{


it(
"approve evidence based recommendation",
()=>{


const engine =
new OperationalGovernanceDecisionEngine();



const result =
engine.evaluate({


routeId:
"MST-02",


confidence:
0.95,


evidence:
[

"STABLE_OPERATION",

"LOW_RISK_SCENARIO"

]


});



expect(result.decision)
.toBe("ALLOW");



expect(result.requiresHumanApproval)
.toBe(true);



});


});
'@


Set-Content `
-Encoding UTF8 `
-Path "$tests/OperationalGovernanceDecisionEngine.test.ts" `
-Value $test



# ------------------------------------------------------------
# Evidence
# ------------------------------------------------------------

Write-Host "[5/5] Create Evidence"


$evidenceJson = @'
{
  "milestone":
  "MCK-OPERATION-004.4",

  "name":
  "Operational Governance Decision Layer",

  "layer":
  "Operational Reality Optimization",

  "input":
  "Operational Recommendation",

  "output":
  "Governance Decision",

  "mutation":
  false,

  "execution":
  false,

  "humanApproval":
  true,

  "status":
  "IMPLEMENTED",

  "test":
  "PENDING"
}
'@


Set-Content `
-Encoding UTF8 `
-Path "$evidence/mck-operation-004-4-governance-decision.json" `
-Value $evidenceJson



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-004.4 MATERIALIZED SUCCESS"
Write-Host "=============================================="
Write-Host ""