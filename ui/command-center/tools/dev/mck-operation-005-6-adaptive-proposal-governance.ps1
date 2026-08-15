$ErrorActionPreference = "Stop"

$Milestone = "MCK-OPERATION-005.6"
$Root = (Get-Location).Path

Write-Host ""
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "$Milestone" -ForegroundColor Cyan
Write-Host "Operational Adaptive Proposal Governance Decision Layer" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host ""

$GovernanceRoot = Join-Path $Root "src\core\operation\reality\learning\governance"
$ContractDir   = Join-Path $GovernanceRoot "contracts"
$EngineDir     = Join-Path $GovernanceRoot "engine"
$TestDir       = Join-Path $GovernanceRoot "tests"
$ToolsDir      = Join-Path $Root "tools\dev"

Write-Host "[1/8] Preparing directories..." -ForegroundColor Yellow

New-Item -ItemType Directory -Force -Path $ContractDir | Out-Null
New-Item -ItemType Directory -Force -Path $EngineDir | Out-Null
New-Item -ItemType Directory -Force -Path $TestDir | Out-Null
New-Item -ItemType Directory -Force -Path $ToolsDir | Out-Null


Write-Host "[2/8] Creating OperationalAdaptiveProposalGovernanceContract.ts..." -ForegroundColor Yellow

$Contract = @'
export type OperationalAdaptiveGovernanceDecision =
    | "ALLOW"
    | "REVIEW"
    | "REJECT";


export interface OperationalAdaptiveProposalGovernanceDecision {


    decisionId:string;


    proposalId:string;


    routeId:string;


    decision:OperationalAdaptiveGovernanceDecision;


    confidence:number;


    reason:string;


    executionAuthorized:boolean;


}
'@

$Contract | Set-Content `
    -Path (Join-Path $ContractDir "OperationalAdaptiveProposalGovernanceContract.ts") `
    -Encoding UTF8


Write-Host "[3/8] Creating OperationalAdaptiveProposalGovernanceDecisionEngine.ts..." -ForegroundColor Yellow

$Engine = @'
import {
    OperationalAdaptiveProposal
} from "../../proposal/contracts/OperationalAdaptiveProposalContract";


import {
    OperationalAdaptiveProposalGovernanceDecision
} from "../contracts/OperationalAdaptiveProposalGovernanceContract";



export class OperationalAdaptiveProposalGovernanceDecisionEngine {



    evaluate(

        proposal:OperationalAdaptiveProposal

    ):OperationalAdaptiveProposalGovernanceDecision {



        let decision:
            "ALLOW" |
            "REVIEW" |
            "REJECT" =
            "REJECT";


        let reason =
            "Adaptive proposal rejected";



        if(
            proposal.status ===
            "PROPOSED"
            &&
            proposal.confidence >= 0.90
        ){


            decision =
                "ALLOW";


            reason =
                "Adaptive proposal meets governance confidence threshold";


        }


        else if(
            proposal.status ===
            "PROPOSED"
            &&
            proposal.confidence >= 0.70
        ){


            decision =
                "REVIEW";


            reason =
                "Adaptive proposal requires governance review";


        }


        else if(
            proposal.status ===
            "REVIEW_REQUIRED"
        ){


            decision =
                "REVIEW";


            reason =
                "Adaptive proposal explicitly requires review";


        }



        return {


            decisionId:
                `${proposal.proposalId}-GOVERNANCE-001`,


            proposalId:
                proposal.proposalId,


            routeId:
                proposal.routeId,


            decision,


            confidence:
                proposal.confidence,


            reason,


            executionAuthorized:
                false


        };


    }


}
'@

$Engine | Set-Content `
    -Path (Join-Path $EngineDir "OperationalAdaptiveProposalGovernanceDecisionEngine.ts") `
    -Encoding UTF8


Write-Host "[4/8] Creating OperationalAdaptiveProposalGovernanceDecisionEngine.test.ts..." -ForegroundColor Yellow

$Test = @'
import {
    describe,
    it,
    expect
} from "vitest";


import {
    OperationalAdaptiveProposalGovernanceDecisionEngine
} from "../engine/OperationalAdaptiveProposalGovernanceDecisionEngine";



describe(

    "MCK-OPERATION-005.6 Operational Adaptive Proposal Governance Decision Layer",

    () => {



        it(

            "allows high-confidence adaptive proposal",

            () => {



                const engine =
                    new OperationalAdaptiveProposalGovernanceDecisionEngine();



                const result =
                    engine.evaluate({


                        proposalId:
                            "MST-02-ADAPTIVE-PROPOSAL-001",


                        routeId:
                            "MST-02",


                        adaptationType:
                            "PATTERN_REINFORCEMENT",


                        proposedChange:
                            "Reinforce the observed operational route pattern",


                        confidence:
                            0.95,


                        reason:
                            "Trusted operational knowledge reinforced",


                        status:
                            "PROPOSED"


                    });



                expect(result.decision)
                    .toBe("ALLOW");



                expect(result.routeId)
                    .toBe("MST-02");



                expect(result.executionAuthorized)
                    .toBe(false);


            }

        );



        it(

            "requires review for medium-confidence proposal",

            () => {



                const engine =
                    new OperationalAdaptiveProposalGovernanceDecisionEngine();



                const result =
                    engine.evaluate({


                        proposalId:
                            "MST-02-ADAPTIVE-PROPOSAL-002",


                        routeId:
                            "MST-02",


                        adaptationType:
                            "KNOWLEDGE_UPDATE",


                        proposedChange:
                            "Update operational knowledge for the route",


                        confidence:
                            0.80,


                        reason:
                            "Operational knowledge can be improved",


                        status:
                            "PROPOSED"


                    });



                expect(result.decision)
                    .toBe("REVIEW");



                expect(result.executionAuthorized)
                    .toBe(false);


            }

        );



        it(

            "reviews insufficient adaptive proposal",

            () => {



                const engine =
                    new OperationalAdaptiveProposalGovernanceDecisionEngine();



                const result =
                    engine.evaluate({


                        proposalId:
                            "MST-02-ADAPTIVE-PROPOSAL-003",


                        routeId:
                            "MST-02",


                        adaptationType:
                            "INSUFFICIENT_SIGNAL",


                        proposedChange:
                            "No operational change proposed",


                        confidence:
                            0.40,


                        reason:
                            "Insufficient operational knowledge",


                        status:
                            "REVIEW_REQUIRED"


                    });



                expect(result.decision)
                    .toBe("REVIEW");



                expect(result.executionAuthorized)
                    .toBe(false);


            }

        );


    }

);
'@

$Test | Set-Content `
    -Path (Join-Path $TestDir "OperationalAdaptiveProposalGovernanceDecisionEngine.test.ts") `
    -Encoding UTF8


Write-Host "[5/8] Creating MCK-OPERATION-005.6 evidence JSON..." -ForegroundColor Yellow

$Evidence = @'
{
  "milestone": "MCK-OPERATION-005.6",
  "name": "Operational Adaptive Proposal Governance Decision Layer",
  "status": "IMPLEMENTED",
  "boundary": {
    "input": "OperationalAdaptiveProposal",
    "output": "OperationalAdaptiveProposalGovernanceDecision",
    "decisions": [
      "ALLOW",
      "REVIEW",
      "REJECT"
    ],
    "execution": false,
    "executionAuthorized": false
  },
  "principle": "Governance may authorize a proposal to proceed toward execution but may not execute operational changes.",
  "nextBoundary": "Operational Execution Boundary"
}
'@

$Evidence | Set-Content `
    -Path (Join-Path $ToolsDir "mck-operation-005-6-adaptive-proposal-governance.json") `
    -Encoding UTF8


Write-Host "[6/8] Validating TypeScript..." -ForegroundColor Yellow

npx tsc --noEmit

if($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "TypeScript validation FAILED." -ForegroundColor Red
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "TypeScript validation PASSED." -ForegroundColor Green
Write-Host ""


Write-Host "[7/8] Running MCK-OPERATION-005.6 tests..." -ForegroundColor Yellow

npx vitest run `
    src/core/operation/reality/learning/governance/tests/OperationalAdaptiveProposalGovernanceDecisionEngine.test.ts

if($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "MCK-OPERATION-005.6 tests FAILED." -ForegroundColor Red
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "MCK-OPERATION-005.6 tests PASSED." -ForegroundColor Green
Write-Host ""


Write-Host "[8/8] Verifying governance boundary..." -ForegroundColor Yellow

$EngineFile =
    Join-Path $EngineDir `
        "OperationalAdaptiveProposalGovernanceDecisionEngine.ts"

$EngineContent =
    Get-Content `
        -Path $EngineFile `
        -Raw

if(
    $EngineContent -notmatch
    "executionAuthorized"
){

    Write-Host ""
    Write-Host "Governance boundary verification FAILED." -ForegroundColor Red
    exit 1

}

if(
    $EngineContent -notmatch
    "false"
){

    Write-Host ""
    Write-Host "Execution authorization must remain FALSE." -ForegroundColor Red
    exit 1

}

Write-Host "Execution authorization boundary verified." -ForegroundColor Green
Write-Host ""


Write-Host "==============================================" -ForegroundColor Green
Write-Host "MCK-OPERATION-005.6 PASS" -ForegroundColor Green
Write-Host "==============================================" -ForegroundColor Green
Write-Host ""

Write-Host "Artifacts:" -ForegroundColor Cyan

Write-Host "  [OK] OperationalAdaptiveProposalGovernanceContract.ts"
Write-Host "  [OK] OperationalAdaptiveProposalGovernanceDecisionEngine.ts"
Write-Host "  [OK] OperationalAdaptiveProposalGovernanceDecisionEngine.test.ts"
Write-Host "  [OK] mck-operation-005-6-adaptive-proposal-governance.json"

Write-Host ""

Write-Host "Governance decisions:" -ForegroundColor Cyan
Write-Host "  ALLOW"
Write-Host "  REVIEW"
Write-Host "  REJECT"

Write-Host ""

Write-Host "Execution Authorized: FALSE" -ForegroundColor Green
Write-Host "Operational Execution: FALSE" -ForegroundColor Green

Write-Host ""

Write-Host "Boundary:" -ForegroundColor Cyan
Write-Host "  Adaptive Proposal"
Write-Host "       ->"
Write-Host "  Governance Decision"
Write-Host "       ->"
Write-Host "  Operational Execution Boundary"

Write-Host ""

Write-Host "Git status:" -ForegroundColor Cyan

git status --short

Write-Host ""
Write-Host "MCK-OPERATION-005.6 automation completed." -ForegroundColor Green
Write-Host ""