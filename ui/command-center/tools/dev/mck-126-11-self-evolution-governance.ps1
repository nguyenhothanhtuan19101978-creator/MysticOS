$ErrorActionPreference = "Stop"

$root = "src/core/world/constitution/strategic-awareness"
$testRoot = "$root/tests"


New-Item `
    $root `
    -ItemType Directory `
    -Force | Out-Null


New-Item `
    $testRoot `
    -ItemType Directory `
    -Force | Out-Null



@'
export interface StrategicAwarenessEvolutionProposalContext {

    feedbackId:
        string;

    learningSignal:
        string;

    confidence:
        number;

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionProposalContext.ts" `
-Encoding UTF8



@'
export interface StrategicAwarenessEvolutionGovernanceResult {

    proposalId:
        string;

    approvalStatus:
        "APPROVED" | "REVIEW";

    governanceRequired:
        boolean;

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionGovernanceResult.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionProposalContext
}
from "./StrategicAwarenessEvolutionProposalContext";


import type {
    StrategicAwarenessEvolutionGovernanceResult
}
from "./StrategicAwarenessEvolutionGovernanceResult";


export interface StrategicAwarenessSelfEvolutionGovernanceContract {


    evaluate(
        context:
            StrategicAwarenessEvolutionProposalContext
    ):
        StrategicAwarenessEvolutionGovernanceResult;


}
'@ | Set-Content `
"$root/StrategicAwarenessSelfEvolutionGovernanceContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessSelfEvolutionGovernanceContract
}
from "./StrategicAwarenessSelfEvolutionGovernanceContract";


import type {
    StrategicAwarenessEvolutionProposalContext
}
from "./StrategicAwarenessEvolutionProposalContext";


import type {
    StrategicAwarenessEvolutionGovernanceResult
}
from "./StrategicAwarenessEvolutionGovernanceResult";


export class StrategicAwarenessSelfEvolutionGovernanceAdapter
implements StrategicAwarenessSelfEvolutionGovernanceContract {


    evaluate(
        context:
            StrategicAwarenessEvolutionProposalContext
    ):
        StrategicAwarenessEvolutionGovernanceResult {


        return {

            proposalId:
                "evolution-proposal-001",


            approvalStatus:
                context.confidence >= 0.8
                    ? "APPROVED"
                    : "REVIEW",


            governanceRequired:
                true

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessSelfEvolutionGovernanceAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessSelfEvolutionGovernanceAdapter
}
from "../StrategicAwarenessSelfEvolutionGovernanceAdapter";


describe(
    "MCK-126.11 Strategic Awareness Self Evolution Governance",
    () => {


        it(
            "should evaluate evolution proposal without bypassing governance",
            () => {


                const adapter =
                    new StrategicAwarenessSelfEvolutionGovernanceAdapter();


                const result =
                    adapter.evaluate(
                        {

                            feedbackId:
                                "feedback-001",


                            learningSignal:
                                "runtime-learning-pattern",


                            confidence:
                                0.9

                        }
                    );


                expect(
                    result.proposalId
                )
                .toBe(
                    "evolution-proposal-001"
                );


                expect(
                    result.approvalStatus
                )
                .toBe(
                    "APPROVED"
                );


                expect(
                    result.governanceRequired
                )
                .toBe(true);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessSelfEvolutionGovernance.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.11 SELF EVOLUTION GOVERNANCE CREATED"
Write-Host "======================================================"