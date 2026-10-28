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

    executionId:
        string;

    executionStatus:
        "PROPOSED" | "REJECTED";

    proposalEvidence:
        string[];

    evolutionIntent:
        string;

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionProposalContext.ts" `
-Encoding UTF8



@'
export interface StrategicAwarenessEvolutionProposalResult {

    proposalId:
        string;

    status:
        "CREATED" | "BLOCKED";

    governanceReviewRequired:
        boolean;

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionProposalResult.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionProposalContext
}
from "./StrategicAwarenessEvolutionProposalContext";


import type {
    StrategicAwarenessEvolutionProposalResult
}
from "./StrategicAwarenessEvolutionProposalResult";


export interface StrategicAwarenessEvolutionProposalContract {


    createProposal(
        context:
            StrategicAwarenessEvolutionProposalContext
    ):
        StrategicAwarenessEvolutionProposalResult;


}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionProposalContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionProposalContract
}
from "./StrategicAwarenessEvolutionProposalContract";


import type {
    StrategicAwarenessEvolutionProposalContext
}
from "./StrategicAwarenessEvolutionProposalContext";


import type {
    StrategicAwarenessEvolutionProposalResult
}
from "./StrategicAwarenessEvolutionProposalResult";


export class StrategicAwarenessEvolutionProposalAdapter
implements StrategicAwarenessEvolutionProposalContract {


    createProposal(
        context:
            StrategicAwarenessEvolutionProposalContext
    ):
        StrategicAwarenessEvolutionProposalResult {


        const valid =

            context.executionStatus === "PROPOSED"
            &&
            context.proposalEvidence.length > 0;



        return {

            proposalId:
                "evolution-proposal-001",

            status:
                valid
                    ? "CREATED"
                    : "BLOCKED",

            governanceReviewRequired:
                true

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionProposalAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessEvolutionProposalAdapter
}
from "../StrategicAwarenessEvolutionProposalAdapter";


describe(
    "MCK-126.17 Strategic Awareness Evolution Proposal",
    () => {


        it(
            "should create governed proposal requiring review",
            () => {


                const adapter =
                    new StrategicAwarenessEvolutionProposalAdapter();



                const result =
                    adapter.createProposal({

                        executionId:
                            "evolution-execution-001",

                        executionStatus:
                            "PROPOSED",

                        proposalEvidence:
                            [
                                "proposal-evidence"
                            ],

                        evolutionIntent:
                            "strategic-awareness-evolution"

                    });



                expect(
                    result.status
                )
                .toBe(
                    "CREATED"
                );


                expect(
                    result.governanceReviewRequired
                )
                .toBe(true);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessEvolutionProposal.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.17 GOVERNED EVOLUTION PROPOSAL CREATED"
Write-Host "======================================================"