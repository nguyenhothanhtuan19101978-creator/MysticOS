# ============================================================
# MCK-OPERATION-003.4
# Operational Reality Memory Consolidation
# MysticOS Automation Script
# ============================================================

$ErrorActionPreference = "Stop"


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-003.4"
Write-Host " Operational Reality Memory Consolidation"
Write-Host "=============================================="
Write-Host ""


# ------------------------------------------------------------
# Paths
# ------------------------------------------------------------

$base = "src/core/operation/reality/memory"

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
# Memory Contract
# ------------------------------------------------------------

Write-Host "[2/5] Create Memory Contract"


$contract = @'
export interface OperationalRealityMemoryRecord {


    memoryId:string;


    routeId:string;


    routeName:string;


    date:string;


    driver:string;


    departureTime:string;


    arrivalTime:string;


    source:string;


}


export interface OperationalRealityMemorySnapshot {


    generatedAt:string;


    records:
    OperationalRealityMemoryRecord[];

}
'@


Set-Content `
-Encoding UTF8 `
-Path "$contracts/OperationalRealityMemoryContract.ts" `
-Value $contract



# ------------------------------------------------------------
# Memory Consolidation Engine
# ------------------------------------------------------------

Write-Host "[3/5] Create Memory Engine"


$engineCode = @'
import {
 OperationalRealityMemoryRecord
}
from "../contracts/OperationalRealityMemoryContract";



export class OperationalMemoryConsolidationEngine {



 consolidate(
    timeline:
    {
        routeId:string;
        routeName:string;
        driver:string;
        startTime:string;
        endTime:string;
    }[],
    date:string
 )
 :
 OperationalRealityMemoryRecord[]
 {



    return timeline.map(
        item => ({


            memoryId:
            `${item.routeId}-${date}`,


            routeId:
            item.routeId,


            routeName:
            item.routeName,


            date,


            driver:
            item.driver,


            departureTime:
            item.startTime,


            arrivalTime:
            item.endTime,


            source:
            "TIMELINE_IMPORT"


        })
    );


 }


}
'@


Set-Content `
-Encoding UTF8 `
-Path "$engine/OperationalMemoryConsolidationEngine.ts" `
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
 OperationalMemoryConsolidationEngine
}
from "../engine/OperationalMemoryConsolidationEngine";



describe(
"MCK-OPERATION-003.4 Operational Reality Memory Consolidation",
()=>{


it(
"create operational memory record",
()=>{


const engine =
new OperationalMemoryConsolidationEngine();



const result =
engine.consolidate(

[

{

routeId:
"MST-02",

routeName:
"Da Lat-Bao Loc",

driver:
"Driver-A",

startTime:
"05:20",

endTime:
"11:30"

}

],

"2026-08-14"

);



expect(result.length)
.toBe(1);



expect(result[0].routeId)
.toBe("MST-02");



expect(result[0].source)
.toBe("TIMELINE_IMPORT");


});


});
'@


Set-Content `
-Encoding UTF8 `
-Path "$tests/OperationalMemoryConsolidationEngine.test.ts" `
-Value $test



# ------------------------------------------------------------
# Evidence
# ------------------------------------------------------------

Write-Host "[5/5] Create Evidence"


$evidenceJson = @'
{
  "milestone":
  "MCK-OPERATION-003.4",

  "name":
  "Operational Reality Memory Consolidation",

  "layer":
  "Operational Reality Knowledge Memory",

  "input":
  "Operational Schedule Timeline",

  "output":
  "Operational Memory Record",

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
-Path "$evidence/mck-operation-003-4-memory-consolidation.json" `
-Value $evidenceJson



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-003.4 MATERIALIZED SUCCESS"
Write-Host "=============================================="
Write-Host ""