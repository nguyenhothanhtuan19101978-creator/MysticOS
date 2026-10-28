$ErrorActionPreference = "Stop"

$Milestone = "MCK-OPERATION-005.5"
$Root = (Get-Location).Path

Write-Host ""
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "$Milestone" -ForegroundColor Cyan
Write-Host "Operational Adaptive Proposal Intelligence Layer" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host ""

$ProposalRoot = Join-Path $Root "src\core\operation\reality\learning\proposal"
$ContractDir  = Join-Path $ProposalRoot "contracts"
$EngineDir    = Join-Path $ProposalRoot "engine"
$TestDir      = Join-Path $ProposalRoot "tests"
$ToolsDir     = Join-Path $Root "tools\dev"

Write-Host "[1/7] Preparing directories..." -ForegroundColor Yellow

New-Item -ItemType Directory -Force -Path $ContractDir | Out-Null
New-Item -ItemType Directory -Force -Path $EngineDir | Out-Null
New-Item -ItemType Directory -Force -Path $TestDir | Out-Null
New-Item -ItemType Directory -Force -Path $ToolsDir | Out-Null


Write-Host "[2/7] Creating OperationalAdaptiveProposalContract.ts..." -ForegroundColor Yellow

$Contract = @'
export type OperationalAdaptiveProposalStatus =
    | "PROPOSED"
    | "REVIEW_REQUIRED";


export interface OperationalAdaptiveProposal {


    proposalId:string;


    routeId:string;


    adaptationType:string;


    proposedChange:string;


    confidence:number;


    reason:string;


    status:OperationalAdaptiveProposalStatus;


}
'@

$Contract | Set-Content `
    -Path (Join-Path $ContractDir "OperationalAdaptiveProposalContract.ts") `
    -Encoding UTF8


Write-Host "[3/7] Creating OperationalAdaptiveProposalIntelligenceEngine.ts..." -ForegroundColor Yellow

$Engine = @'
import {
    OperationalAdaptiveInsight
} from "../../adaptive/contracts/OperationalAdaptiveIntelligenceContract";


import {
    OperationalAdaptiveProposal
} from "../contracts/OperationalAdaptiveProposalContract";



export class OperationalAdaptiveProposalIntelligenceEngine {



    propose(

        insight:OperationalAdaptiveInsight

    ):OperationalAdaptiveProposal {



        let proposedChange =
            "No operational change proposed";


        let status:
            "PROPOSED" |
            "REVIEW_REQUIRED" =
            "REVIEW_REQUIRED";



        if(
            insight.adaptationType ===
            "PATTERN_REINFORCEMENT"
        ){


            proposedChange =
                "Reinforce the observed operational route pattern";


            status =
                "PROPOSED";


        }


        else if(
            insight.adaptationType ===
            "KNOWLEDGE_UPDATE"
        ){


            proposedChange =
                "Update operational knowledge for the route";


            status =
                "PROPOSED";


        }



        return {


            proposalId:
                `${insight.routeId}-ADAPTIVE-PROPOSAL-001`,


            routeId:
                insight.routeId,


            adaptationType:
                insight.adaptationType,


            proposedChange,


            confidence:
                insight.confidence,


            reason:
                insight.reason,


            status


        };


    }


}
'@

$Engine | Set-Content `
    -Path (Join-Path $EngineDir "OperationalAdaptiveProposalIntelligenceEngine.ts") `
    -Encoding UTF8


Write-Host "[4/7] Creating OperationalAdaptiveProposalIntelligenceEngine.test.ts..." -ForegroundColor Yellow

$Test = @'
import {
    describe,
    it,
    expect
} from "vitest";


import {
    OperationalAdaptiveProposalIntelligenceEngine
} from "../engine/OperationalAdaptiveProposalIntelligenceEngine";



describe(

    "MCK-OPERATION-005.5 Operational Adaptive Proposal Intelligence Layer",

    () => {



        it(

            "generate proposal from adaptive insight",

            () => {



                const engine =
                    new OperationalAdaptiveProposalIntelligenceEngine();



                const result =
                    engine.propose({


                        adaptiveId:
                            "MST-02-ADAPTIVE-001",


                        routeId:
                            "MST-02",


                        adaptationType:
                            "PATTERN_REINFORCEMENT",


                        confidence:
                            0.95,


                        reason:
                            "Trusted operational knowledge reinforced"


                    });



                expect(result.routeId)
                    .toBe("MST-02");



                expect(result.adaptationType)
                    .toBe(
                        "PATTERN_REINFORCEMENT"
                    );



                expect(result.status)
                    .toBe(
                        "PROPOSED"
                    );



                expect(result.proposedChange)
                    .toContain(
                        "Reinforce"
                    );


            }

        );



        it(

            "does not execute operational change",

            () => {



                const engine =
                    new OperationalAdaptiveProposalIntelligenceEngine();



                const result =
                    engine.propose({


                        adaptiveId:
                            "MST-02-ADAPTIVE-002",


                        routeId:
                            "MST-02",


                        adaptationType:
                            "INSUFFICIENT_SIGNAL",


                        confidence:
                            0.40,


                        reason:
                            "Insufficient operational knowledge"


                    });



                expect(result.status)
                    .toBe(
                        "REVIEW_REQUIRED"
                    );



                expect(result.proposedChange)
                    .toBe(
                        "No operational change proposed"
                    );


            }

        );


    }

);
'@

$Test | Set-Content `
    -Path (Join-Path $TestDir "OperationalAdaptiveProposalIntelligenceEngine.test.ts") `
    -Encoding UTF8


Write-Host "[5/7] Creating MCK-OPERATION-005.5 evidence JSON..." -ForegroundColor Yellow

$Evidence = @'
{
  "milestone": "MCK-OPERATION-005.5",
  "name": "Operational Adaptive Proposal Intelligence Layer",
  "status": "IMPLEMENTED",
  "boundary": {
    "input": "OperationalAdaptiveInsight",
    "output": "OperationalAdaptiveProposal",
    "execution": false,
    "governanceDecision": false
  },
  "principle": "Adaptive intelligence may propose operational change but may not execute or authorize the change.",
  "nextBoundary": "Governance / Decision"
}
'@

$Evidence | Set-Content `
    -Path (Join-Path $ToolsDir "mck-operation-005-5-adaptive-proposal.json") `
    -Encoding UTF8


Write-Host "[6/7] Validating TypeScript..." -ForegroundColor Yellow

npx tsc --noEmit

if($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "TypeScript validation FAILED." -ForegroundColor Red
    exit $LASTEXITCODE

}


Write-Host ""
Write-Host "TypeScript validation PASSED." -ForegroundColor Green
Write-Host ""


Write-Host "[7/7] Running MCK-OPERATION-005.5 tests..." -ForegroundColor Yellow

npx vitest run `
    src/core/operation/reality/learning/proposal/tests/OperationalAdaptiveProposalIntelligenceEngine.test.ts

if($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "MCK-OPERATION-005.5 tests FAILED." -ForegroundColor Red
    exit $LASTEXITCODE

}


Write-Host ""
Write-Host "==============================================" -ForegroundColor Green
Write-Host "MCK-OPERATION-005.5 PASS" -ForegroundColor Green
Write-Host "==============================================" -ForegroundColor Green
Write-Host ""

Write-Host "Artifacts:" -ForegroundColor Cyan

Write-Host "  [OK] OperationalAdaptiveProposalContract.ts"
Write-Host "  [OK] OperationalAdaptiveProposalIntelligenceEngine.ts"
Write-Host "  [OK] OperationalAdaptiveProposalIntelligenceEngine.test.ts"
Write-Host "  [OK] mck-operation-005-5-adaptive-proposal.json"

Write-Host ""

Write-Host "Boundary:" -ForegroundColor Cyan
Write-Host "  Adaptive Insight"
Write-Host "       ->"
Write-Host "  Adaptive Proposal"
Write-Host "       ->"
Write-Host "  Governance / Decision Boundary"

Write-Host ""

Write-Host "Execution: FALSE" -ForegroundColor Green
Write-Host "Governance Authorization: FALSE" -ForegroundColor Green

Write-Host ""
Write-Host "Git status:" -ForegroundColor Cyan

git status --short

Write-Host ""
Write-Host "MCK-OPERATION-005.5 automation completed." -ForegroundColor Green
Write-Host ""