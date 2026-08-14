# ============================================================
# MCK-OPERATION-003.2
# Operational Assignment Excel Import Layer
# MysticOS Automation Script
# ============================================================

$ErrorActionPreference = "Stop"


Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-003.2"
Write-Host " Operational Assignment Excel Import Layer"
Write-Host "=============================================="
Write-Host ""


# ------------------------------------------------------------
# Paths
# ------------------------------------------------------------

$base = "src/core/operation/reality/import"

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
# Import Contract
# ------------------------------------------------------------

Write-Host "[2/5] Create Import Contract"


$contract = @'
export interface OperationalAssignmentRecord {


    mst:string;


    routeName:string;


    driver:string;


    departureTime:string;


    arrivalTime:string;


}


export interface OperationalAssignmentImportResult {


    source:string;


    importedAt:string;


    records:
        OperationalAssignmentRecord[];


}
'@


Set-Content `
-Encoding UTF8 `
-Path "$contracts/OperationalAssignmentImportContract.ts" `
-Value $contract



# ------------------------------------------------------------
# Excel Assignment Parser
# ------------------------------------------------------------

Write-Host "[3/5] Create Excel Parser"


$parser = @'
import {
 OperationalAssignmentRecord
}
from "../contracts/OperationalAssignmentImportContract";


export class ExcelAssignmentParser {


 parse(
    rows:Record<string,string>[]
 )
 : OperationalAssignmentRecord[] {


    return rows.map(
        row => ({


            mst:
            row.MST,


            routeName:
            row.Route,


            driver:
            row.Driver,


            departureTime:
            row.Departure,


            arrivalTime:
            row.Arrival


        })
    );


 }


}
'@


Set-Content `
-Encoding UTF8 `
-Path "$engine/ExcelAssignmentParser.ts" `
-Value $parser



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
 ExcelAssignmentParser
}
from "../engine/ExcelAssignmentParser";



describe(
"MCK-OPERATION-003.2 Excel Assignment Import",
()=>{


it(
"parse assignment excel rows",
()=>{


const parser =
new ExcelAssignmentParser();



const result =
parser.parse([

{

MST:"MST-02",

Route:"Da Lat-Bao Loc",

Driver:"Driver-A",

Departure:"05:20",

Arrival:"11:30"

}

]);



expect(result.length)
.toBe(1);



expect(result[0].mst)
.toBe("MST-02");


});


});
'@


Set-Content `
-Encoding UTF8 `
-Path "$tests/ExcelAssignmentParser.test.ts" `
-Value $test



# ------------------------------------------------------------
# Evidence
# ------------------------------------------------------------

Write-Host "[5/5] Create Evidence"


$evidenceJson = @'
{
  "milestone":
  "MCK-OPERATION-003.2",

  "name":
  "Operational Assignment Excel Import Layer",

  "layer":
  "Operational Reality Knowledge Memory",

  "source":
  "EXCEL",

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
-Path "$evidence/mck-operation-003-2-excel-import.json" `
-Value $evidenceJson



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-OPERATION-003.2 MATERIALIZED SUCCESS"
Write-Host "=============================================="
Write-Host ""