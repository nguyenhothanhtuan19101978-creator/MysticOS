$ErrorActionPreference = "Stop"

$Root = Get-Location

$Dirs = @(
    "src/core/intelligence/constitution/contracts",
    "src/core/intelligence/constitution/runtime",
    "src/core/intelligence/constitution/governance",
    "src/core/intelligence/constitution/__tests__",
    "evidence/MCK-FOUNDER-CONSTITUTION-001"
)

foreach ($dir in $Dirs) {
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
}


@'
export type ConstitutionRuleType =
  | "preservation"
  | "evolution"
  | "evidence";

export interface ConstitutionRuleContract {

  id: string;

  type: ConstitutionRuleType;

  description: string;

  enabled: boolean;

}
'@ | Out-File `
"src/core/intelligence/constitution/contracts/ConstitutionRuleContract.ts" `
-Encoding utf8


@'
export interface EvolutionBoundaryContract {

  allowed: boolean;

  reason: string;

  evidenceRequired: boolean;

}
'@ | Out-File `
"src/core/intelligence/constitution/contracts/EvolutionBoundaryContract.ts" `
-Encoding utf8


@'
export interface DecisionAuthorityContract {

  source:
    | "brain"
    | "founder"
    | "operator";

  approved: boolean;

}
'@ | Out-File `
"src/core/intelligence/constitution/contracts/DecisionAuthorityContract.ts" `
-Encoding utf8


@'
import type {
 ConstitutionRuleContract
} from "../contracts/ConstitutionRuleContract";

export class ConstitutionRuntime {

 private rules:
 ConstitutionRuleContract[] = [

 {
  id:"RULE-001",
  type:"preservation",
  description:
   "Protect stable reality contracts",
  enabled:true
 },

 {
  id:"RULE-002",
  type:"evidence",
  description:
   "Evolution requires evidence",
  enabled:true
 }

 ];


 getRules(){

  return this.rules;

 }

}
'@ | Out-File `
"src/core/intelligence/constitution/runtime/ConstitutionRuntime.ts" `
-Encoding utf8


@'
import type {
 EvolutionBoundaryContract
} from "../contracts/EvolutionBoundaryContract";


export class RuleValidationEngine {


 validate(
  evidenceAvailable:boolean
 ):EvolutionBoundaryContract {


  if(!evidenceAvailable){

   return {
    allowed:false,
    reason:
     "Evidence checkpoint required",
    evidenceRequired:true
   };

  }


  return {
   allowed:true,
   reason:"Constitution passed",
   evidenceRequired:false
  };

 }

}
'@ | Out-File `
"src/core/intelligence/constitution/runtime/RuleValidationEngine.ts" `
-Encoding utf8


@'
export class EvolutionGuard {

 validate(){

  return {
   protected:true,
   message:
    "Evolution must preserve founder constitution"
  };

 }

}
'@ | Out-File `
"src/core/intelligence/constitution/governance/EvolutionGuard.ts" `
-Encoding utf8


@'
export class RealityPreservationGuard {

 protectedAssets = [

  "MCK-REALITY-3D-VISUAL-016",
  "Spatial Reality Rendering",
  "Energy Layers"

 ];

 list(){

  return this.protectedAssets;

 }

}
'@ | Out-File `
"src/core/intelligence/constitution/governance/RealityPreservationGuard.ts" `
-Encoding utf8


@'
import { describe, it, expect } from "vitest";
import { ConstitutionRuntime } from "../runtime/ConstitutionRuntime";

describe(
 "MCK-FOUNDER-CONSTITUTION-001",
 ()=>{

 it(
 "loads founder rules",
 ()=>{

 const runtime =
  new ConstitutionRuntime();

 expect(
  runtime.getRules().length
 ).toBeGreaterThan(0);

 });

});
'@ | Out-File `
"src/core/intelligence/constitution/__tests__/FounderConstitution.test.ts" `
-Encoding utf8


@"
MCK-FOUNDER-CONSTITUTION-001

Status:
Materialized

Baseline:
f4b99618

Module:
MysticOS Founder Constitution Layer

Generated:
$(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
"@ | Out-File `
"evidence/MCK-FOUNDER-CONSTITUTION-001/materialization-report.txt" `
-Encoding utf8


Write-Host ""
Write-Host "================================="
Write-Host "MCK-FOUNDER-CONSTITUTION-001 DONE"
Write-Host "================================="