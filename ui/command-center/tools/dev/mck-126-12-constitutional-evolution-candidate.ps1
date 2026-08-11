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
export interface StrategicAwarenessConstitutionalEvolutionCandidateContext {

    proposalId:
        string;

    governanceStatus:
        "APPROVED" | "REVIEW";

    evolutionIntent:
        string;

    evidence:
        string[];

}
'@ | Set-Content `
"$root/StrategicAwarenessConstitutionalEvolutionCandidateContext.ts" `
-Encoding UTF8



@'
export interface StrategicAwarenessConstitutionalEvolutionCandidate {

    candidateId:
        string;

    status:
        "CANDIDATE_CREATED" | "BLOCKED";

    requiresConstitutionReview:
        boolean;

}
'@ | Set-Content `
"$root/StrategicAwarenessConstitutionalEvolutionCandidate.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessConstitutionalEvolutionCandidateContext
}
from "./StrategicAwarenessConstitutionalEvolutionCandidateContext";


import type {
    StrategicAwarenessConstitutionalEvolutionCandidate
}
from "./StrategicAwarenessConstitutionalEvolutionCandidate";


export interface StrategicAwarenessConstitutionalEvolutionCandidateContract {


    createCandidate(
        context:
            StrategicAwarenessConstitutionalEvolutionCandidateContext
    ):
        StrategicAwarenessConstitutionalEvolutionCandidate;


}
'@ | Set-Content `
"$root/StrategicAwarenessConstitutionalEvolutionCandidateContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessConstitutionalEvolutionCandidateContract
}
from "./StrategicAwarenessConstitutionalEvolutionCandidateContract";


import type {
    StrategicAwarenessConstitutionalEvolutionCandidateContext
}
from "./StrategicAwarenessConstitutionalEvolutionCandidateContext";


import type {
    StrategicAwarenessConstitutionalEvolutionCandidate
}
from "./StrategicAwarenessConstitutionalEvolutionCandidate";


export class StrategicAwarenessConstitutionalEvolutionCandidateAdapter
implements StrategicAwarenessConstitutionalEvolutionCandidateContract {


    createCandidate(
        context:
            StrategicAwarenessConstitutionalEvolutionCandidateContext
    ):
        StrategicAwarenessConstitutionalEvolutionCandidate {


        if (
            context.governanceStatus !== "APPROVED"
        ) {

            return {

                candidateId:
                    "blocked-candidate-001",

                status:
                    "BLOCKED",

                requiresConstitutionReview:
                    true

            };

        }


        return {

            candidateId:
                "constitutional-evolution-candidate-001",

            status:
                "CANDIDATE_CREATED",

            requiresConstitutionReview:
                true

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessConstitutionalEvolutionCandidateAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessConstitutionalEvolutionCandidateAdapter
}
from "../StrategicAwarenessConstitutionalEvolutionCandidateAdapter";


describe(
    "MCK-126.12 Strategic Awareness Constitutional Evolution Candidate",
    () => {


        it(
            "should create evolution candidate without bypassing constitution review",
            () => {


                const adapter =
                    new StrategicAwarenessConstitutionalEvolutionCandidateAdapter();


                const result =
                    adapter.createCandidate({

                        proposalId:
                            "evolution-proposal-001",

                        governanceStatus:
                            "APPROVED",

                        evolutionIntent:
                            "adaptive-runtime-improvement",

                        evidence:
                            [
                                "feedback-evidence"
                            ]

                    });


                expect(
                    result.candidateId
                )
                .toBe(
                    "constitutional-evolution-candidate-001"
                );


                expect(
                    result.status
                )
                .toBe(
                    "CANDIDATE_CREATED"
                );


                expect(
                    result.requiresConstitutionReview
                )
                .toBe(true);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessConstitutionalEvolutionCandidate.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.12 CONSTITUTIONAL EVOLUTION CANDIDATE CREATED"
Write-Host "======================================================"