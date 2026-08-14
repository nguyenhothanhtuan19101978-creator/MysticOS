# ============================================================
# MCK-OPERATION-004.1
# Operational Pattern Discovery Engine
# MysticOS Automation Script
# ============================================================

$ErrorActionPreference = "Stop"


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-004.1"
Write-Host " Operational Pattern Discovery Engine"
Write-Host "=============================================="
Write-Host ""


# ------------------------------------------------------------
# Paths
# ------------------------------------------------------------

$base = "src/core/operation/reality/optimization/pattern"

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
# Pattern Contract
# ------------------------------------------------------------

Write-Host "[2/5] Create Pattern Contract"


$contract = @'
export interface OperationalPattern {


    patternId:string;


    routeId:string;


    patternType:string;


    confidence:number;


    evidenceCount:number;


}


export type OperationalPatternType =

    | "STABLE_OPERATION"

    | "DEPARTURE_DEVIATION"

    | "FREQUENT_DELAY"

    | "ROUTE_VARIANCE";
'@


Set-Content `
-Encoding UTF8 `
-Path "$contracts/OperationalPatternContract.ts" `
-Value $contract



# ------------------------------------------------------------
# Pattern Discovery Engine
# ------------------------------------------------------------

Write-Host "[3/5] Create Pattern Engine"


$engineCode = @'
import {
 OperationalPattern
}
from "../contracts/OperationalPatternContract";



export class OperationalPatternDiscoveryEngine {



 discover(
    records:
    {
        routeId:string;
        departureTime:string;
    }[]
 )
 :
 OperationalPattern[]
 {


    const grouped =
    new Map<string,string[]>();


    records.forEach(record=>{


        const current =
        grouped.get(record.routeId)
        ?? [];


        current.push(
            record.departureTime
        );


        grouped.set(
            record.routeId,
            current
        );


    });



    return Array.from(
        grouped.entries()
    )
    .map(
        ([routeId,times])=>{


            const stable =
            new Set(times).size === 1;



            return {


                patternId:
                `${routeId}-PATTERN-001`,


                routeId,


                patternType:
                stable
                ?
                "STABLE_OPERATION"
                :
                "DEPARTURE_DEVIATION",


                confidence:
                stable
                ?
                1
                :
                0.5,


                evidenceCount:
                times.length


            };


        }
    );


 }


}
'@


Set-Content `
-Encoding UTF8 `
-Path "$engine/OperationalPatternDiscoveryEngine.ts" `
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
 OperationalPatternDiscoveryEngine
}
from "../engine/OperationalPatternDiscoveryEngine";



describe(
"MCK-OPERATION-004.1 Operational Pattern Discovery Engine",
()=>{


it(
"detect stable operation pattern",
()=>{


const engine =
new OperationalPatternDiscoveryEngine();



const result =
engine.discover([


{

routeId:
"MST-02",

departureTime:
"05:20"

},


{

routeId:
"MST-02",

departureTime:
"05:20"

}


]);



expect(result.length)
.toBe(1);



expect(result[0].patternType)
.toBe(
"STABLE_OPERATION"
);



});


});
'@


Set-Content `
-Encoding UTF8 `
-Path "$tests/OperationalPatternDiscoveryEngine.test.ts" `
-Value $test



# ------------------------------------------------------------
# Evidence
# ------------------------------------------------------------

Write-Host "[5/5] Create Evidence"


$evidenceJson = @'
{
  "milestone":
  "MCK-OPERATION-004.1",

  "name":
  "Operational Pattern Discovery Engine",

  "layer":
  "Operational Reality Optimization",

  "input":
  "Operational Memory Records",

  "output":
  "Operational Pattern",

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
-Path "$evidence/mck-operation-004-1-pattern-discovery.json" `
-Value $evidenceJson



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-004.1 MATERIALIZED SUCCESS"
Write-Host "=============================================="
Write-Host ""