# ============================================================
# MCK-OPERATION-005.2
# Operational Learning Memory Engine
# MysticOS Automation Script
# ============================================================

$ErrorActionPreference = "Stop"


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-005.2"
Write-Host " Operational Learning Memory Engine"
Write-Host "=============================================="
Write-Host ""



# ------------------------------------------------------------
# Paths
# ------------------------------------------------------------

$base = "src/core/operation/reality/learning/memory"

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
# Learning Memory Contract
# ------------------------------------------------------------

Write-Host "[2/5] Create Learning Memory Contract"


$contract = @'
export interface OperationalLearningMemoryRecord {


    learningId:string;


    routeId:string;


    learnedPattern:string;


    confidence:number;


    evidenceCount:number;


}


export type OperationalLearningPattern =

    | "HIGH_STABILITY"

    | "DELAY_TENDENCY"

    | "VARIABLE_OPERATION"

    | "INSUFFICIENT_DATA";
'@


Set-Content `
-Encoding UTF8 `
-Path "$contracts/OperationalLearningMemoryContract.ts" `
-Value $contract



# ------------------------------------------------------------
# Learning Memory Engine
# ------------------------------------------------------------

Write-Host "[3/5] Create Learning Memory Engine"


$engineCode = @'
import {
 OperationalLearningMemoryRecord
}
from "../contracts/OperationalLearningMemoryContract";



export class OperationalLearningMemoryEngine {



learn(
    input:
    {
        routeId:string;

        deviationMinutes:number[];

    }
)
:
OperationalLearningMemoryRecord
{


    const count =
    input.deviationMinutes.length;



    const average =
    input.deviationMinutes.reduce(
        (a,b)=>a+b,
        0
    )
    /
    count;



    let pattern =
    "INSUFFICIENT_DATA";



    let confidence =
    0.5;



    if(
        average <= 5
    ){

        pattern =
        "HIGH_STABILITY";

        confidence =
        0.9;

    }


    else if(
        average > 15
    ){

        pattern =
        "DELAY_TENDENCY";

        confidence =
        0.7;

    }



    else {

        pattern =
        "VARIABLE_OPERATION";

        confidence =
        0.6;

    }



    return {


        learningId:
        `${input.routeId}-LEARNING-001`,


        routeId:
        input.routeId,


        learnedPattern:
        pattern,


        confidence,


        evidenceCount:
        count


    };


}



}
'@


Set-Content `
-Encoding UTF8 `
-Path "$engine/OperationalLearningMemoryEngine.ts" `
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
 OperationalLearningMemoryEngine
}
from "../engine/OperationalLearningMemoryEngine";



describe(
"MCK-OPERATION-005.2 Operational Learning Memory Engine",
()=>{


it(
"create learning memory from experience",
()=>{


const engine =
new OperationalLearningMemoryEngine();



const result =
engine.learn({


routeId:
"MST-02",


deviationMinutes:
[
2,
3,
1
]


});



expect(result.routeId)
.toBe("MST-02");



expect(result.learnedPattern)
.toBe(
"HIGH_STABILITY"
);



expect(result.evidenceCount)
.toBe(3);



});


});
'@


Set-Content `
-Encoding UTF8 `
-Path "$tests/OperationalLearningMemoryEngine.test.ts" `
-Value $test



# ------------------------------------------------------------
# Evidence
# ------------------------------------------------------------

Write-Host "[5/5] Create Evidence"


$evidenceJson = @'
{
  "milestone":
  "MCK-OPERATION-005.2",

  "name":
  "Operational Learning Memory Engine",

  "layer":
  "Operational Autonomous Learning",

  "input":
  "Operational Experience Record",

  "output":
  "Operational Learning Memory",

  "mutation":
  false,

  "execution":
  false,

  "status":
  "IMPLEMENTED",

  "test":
  "PENDING"
}
'@


Set-Content `
-Encoding UTF8 `
-Path "$evidence/mck-operation-005-2-learning-memory.json" `
-Value $evidenceJson



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-005.2 MATERIALIZED SUCCESS"
Write-Host "=============================================="
Write-Host ""