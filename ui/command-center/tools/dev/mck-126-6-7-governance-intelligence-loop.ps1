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
export interface StrategicAwarenessEvolutionState {

    awarenessId: string;

    governanceDecision:
        "ALLOW" | "REVIEW" | "DENY";

    evidence:
        string[];

    confidenceDelta:
        number;

    evolutionTimestamp:
        string;

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionState.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionState
}
from "./StrategicAwarenessEvolutionState";


export interface StrategicAwarenessGovernanceLoopContract {


    recordGovernanceFeedback(
        feedback:
            StrategicAwarenessEvolutionState
    ):
        StrategicAwarenessEvolutionState;


}
'@ | Set-Content `
"$root/StrategicAwarenessGovernanceLoopContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionState
}
from "./StrategicAwarenessEvolutionState";


import type {
    StrategicAwarenessGovernanceLoopContract
}
from "./StrategicAwarenessGovernanceLoopContract";


export class StrategicAwarenessGovernanceFeedbackAdapter
implements StrategicAwarenessGovernanceLoopContract {


    recordGovernanceFeedback(
        feedback:
            StrategicAwarenessEvolutionState
    ):
        StrategicAwarenessEvolutionState {


        return {

            awarenessId:
                feedback.awarenessId,


            governanceDecision:
                feedback.governanceDecision,


            evidence:
                feedback.evidence,


            confidenceDelta:
                feedback.confidenceDelta,


            evolutionTimestamp:
                feedback.evolutionTimestamp

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessGovernanceFeedbackAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessGovernanceFeedbackAdapter
}
from "../StrategicAwarenessGovernanceFeedbackAdapter";


describe(
    "MCK-126.6.7 Strategic Awareness Governance Intelligence Loop",
    () => {


        it(
            "should record governance feedback without bypassing governance",
            () => {


                const adapter =
                    new StrategicAwarenessGovernanceFeedbackAdapter();


                const evolution =
                    adapter.recordGovernanceFeedback(
                        {

                            awarenessId:
                                "strategic-awareness-runtime",


                            governanceDecision:
                                "REVIEW",


                            evidence:
                                [
                                    "governance-feedback"
                                ],


                            confidenceDelta:
                                0,


                            evolutionTimestamp:
                                new Date().toISOString()

                        }
                    );


                expect(
                    evolution.governanceDecision
                )
                .toBe(
                    "REVIEW"
                );


                expect(
                    evolution.evidence.length
                )
                .toBe(1);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessGovernanceIntelligenceLoop.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.6.7 GOVERNANCE INTELLIGENCE LOOP CREATED"
Write-Host "======================================================"