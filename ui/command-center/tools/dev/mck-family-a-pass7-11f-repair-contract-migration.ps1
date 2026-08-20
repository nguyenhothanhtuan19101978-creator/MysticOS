param()

$ErrorActionPreference = "Stop"

$Root = Resolve-Path "$PSScriptRoot\..\..\"

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "MCK-FAMILY-A-PASS7-11F REPAIR CONTRACT MIGRATION"
Write-Host "Root: $Root"
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""


function Write-File(
    [string]$Path,
    [string]$Content
) {

    $FullPath = Join-Path $Root $Path

    $Folder = Split-Path $FullPath

    if (!(Test-Path $Folder)) {
        New-Item -ItemType Directory -Path $Folder -Force | Out-Null
    }


    Set-Content `
        -Path $FullPath `
        -Value $Content `
        -Encoding UTF8


    Write-Host "PATCHED $Path" -ForegroundColor Green
}



# ==================================================
# RepairProposal contract
# ==================================================

Write-File `
"src/core/intelligence/code-vision/repair/RepairProposal.ts" `
@'
import type {
  RepairEvidence
} from "./RepairEvidence";


import {
  RepairStrategy
} from "./RepairStrategy";


export type RepairStrategyType =
  typeof RepairStrategy[keyof typeof RepairStrategy];


export type RepairRiskLevel =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";


export type RepairImpactLevel =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";


export interface RepairConfidence {

  score:number;

  level:RepairRiskLevel;

}



export interface RepairProposal {


  id:string;


  description?:string;


  targetFile?:string;


  operation?:string;


  issue?:string;


  strategy:RepairStrategyType;


  severity?:RepairRiskLevel;


  summary:string;


  evidence:RepairEvidence[];


  confidence?:RepairConfidence;


  riskScore?:number;


  impactLevel?:RepairImpactLevel;


  approved:boolean;

}
'@



# ==================================================
# ArchitectureRepairAdvisor
# ==================================================

Write-File `
"src/core/intelligence/code-vision/repair/ArchitectureRepairAdvisor.ts" `
@'
import type {
  RepairProposal
} from "./RepairProposal";


import type {
  RepairEvidence
} from "./RepairEvidence";


import {
  RepairStrategy
} from "./RepairStrategy";


export interface ArchitectureIssue {

  type:string;

  file:string;

  symbol?:string;

  description:string;

}



export class ArchitectureRepairAdvisor {


  analyze(
    issues:ArchitectureIssue[]
  ):RepairProposal[] {


    return issues.map(
      issue => this.createProposal(issue)
    );

  }



  private createProposal(
    issue:ArchitectureIssue
  ):RepairProposal {


    const evidence:RepairEvidence = {

      file:issue.file,

      symbol:issue.symbol,

      description:issue.description,

      detectedPattern:issue.type,

      expectedPattern:
        "Respect architecture boundary"

    };



    return {


      id:
        `repair-${Date.now()}`,

      description:
        issue.description,


      targetFile:
        issue.file,


      operation:
        "CREATE_ADAPTER",


      issue:
        "DEPENDENCY_VIOLATION",


      strategy:
        RepairStrategy.CREATE_ADAPTER,


      severity:
        "HIGH",


      summary:
        `Repair recommendation generated for ${issue.file}`,



      evidence:[
        evidence
      ],



      confidence:{
        score:92,
        level:"HIGH"
      },



      riskScore:
        35,


      impactLevel:
        "MEDIUM",



      approved:false

    };

  }

}
'@



# ==================================================
# Validation
# ==================================================

$Evidence =
Join-Path $Root `
"family-a-pass7-11f-repair-contract-migration-evidence.txt"


@"
==================================================
MCK-FAMILY-A-PASS7-11F COMPLETE
==================================================

Patched:
- RepairProposal.ts
- ArchitectureRepairAdvisor.ts

Mode:
AUTONOMOUS CONTRACT MIGRATION

Next:
npx tsc -b --pretty false

==================================================
"@ |
Set-Content `
-Path $Evidence `
-Encoding UTF8


Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "PASS7.11F COMPLETE"
Write-Host "==================================================" -ForegroundColor Cyan