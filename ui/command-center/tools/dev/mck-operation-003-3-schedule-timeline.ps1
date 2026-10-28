# ============================================================
# MCK-OPERATION-003.3
# Operational Schedule Timeline Engine
# MysticOS Automation Script
# ============================================================

$ErrorActionPreference = "Stop"


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-003.3"
Write-Host " Operational Schedule Timeline Engine"
Write-Host "=============================================="
Write-Host ""


# ------------------------------------------------------------
# Paths
# ------------------------------------------------------------

$base = "src/core/operation/reality/timeline"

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
# Timeline Contract
# ------------------------------------------------------------

Write-Host "[2/5] Create Timeline Contract"


$contract = @'
export interface OperationalScheduleTimelineItem {


    routeId:string;


    routeName:string;


    driver:string;


    startTime:string;


    endTime:string;


}


export interface OperationalScheduleTimeline {


    generatedAt:string;


    items:
        OperationalScheduleTimelineItem[];

}
'@


Set-Content `
-Encoding UTF8 `
-Path "$contracts/OperationalScheduleTimelineContract.ts" `
-Value $contract



# ------------------------------------------------------------
# Timeline Engine
# ------------------------------------------------------------

Write-Host "[3/5] Create Timeline Engine"


$engineCode = @'
import {
 OperationalScheduleTimelineItem
}
from "../contracts/OperationalScheduleTimelineContract";


export class OperationalScheduleTimelineEngine {



 generate(
    assignments:
    {
        mst:string;
        routeName:string;
        driver:string;
        departureTime:string;
        arrivalTime:string;
    }[]
 )
 : OperationalScheduleTimelineItem[] {



    return assignments.map(
        assignment => ({


            routeId:
            assignment.mst,


            routeName:
            assignment.routeName,


            driver:
            assignment.driver,


            startTime:
            assignment.departureTime,


            endTime:
            assignment.arrivalTime


        })
    );


 }


}
'@


Set-Content `
-Encoding UTF8 `
-Path "$engine/OperationalScheduleTimelineEngine.ts" `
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
 OperationalScheduleTimelineEngine
}
from "../engine/OperationalScheduleTimelineEngine";



describe(
"MCK-OPERATION-003.3 Operational Schedule Timeline Engine",
()=>{


it(
"generate schedule timeline from assignment",
()=>{


const engine =
new OperationalScheduleTimelineEngine();



const result =
engine.generate([

{

mst:
"MST-02",

routeName:
"Da Lat-Bao Loc",

driver:
"Driver-A",

departureTime:
"05:20",

arrivalTime:
"11:30"

}

]);



expect(result.length)
.toBe(1);



expect(result[0].routeId)
.toBe("MST-02");



expect(result[0].startTime)
.toBe("05:20");


});


});
'@


Set-Content `
-Encoding UTF8 `
-Path "$tests/OperationalScheduleTimelineEngine.test.ts" `
-Value $test



# ------------------------------------------------------------
# Evidence
# ------------------------------------------------------------

Write-Host "[5/5] Create Evidence"


$evidenceJson = @'
{
  "milestone":
  "MCK-OPERATION-003.3",

  "name":
  "Operational Schedule Timeline Engine",

  "layer":
  "Operational Reality Knowledge Memory",

  "input":
  "Operational Assignment Dataset",

  "output":
  "Timeline Model",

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
-Path "$evidence/mck-operation-003-3-schedule-timeline.json" `
-Value $evidenceJson



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-003.3 MATERIALIZED SUCCESS"
Write-Host "=============================================="
Write-Host ""