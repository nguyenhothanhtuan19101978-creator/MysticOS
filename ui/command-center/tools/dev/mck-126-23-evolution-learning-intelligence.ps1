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
export interface StrategicAwarenessEvolutionLearningContext {

    memoryId:
        string;

    learningSignals:
        string[];

    governancePatterns:
        string[];

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionLearningContext.ts" `
-Encoding UTF8



@'
export interface StrategicAwarenessEvolutionLearningResult {

    learningId:
        string;

    insights:
        string[];

    confidence:
        number;

    requiresGovernanceReview:
        boolean;

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionLearningResult.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionLearningContext
}
from "./StrategicAwarenessEvolutionLearningContext";


import type {
    StrategicAwarenessEvolutionLearningResult
}
from "./StrategicAwarenessEvolutionLearningResult";


export interface StrategicAwarenessEvolutionLearningContract {


    analyzeLearning(
        context:
            StrategicAwarenessEvolutionLearningContext
    ):
        StrategicAwarenessEvolutionLearningResult;


}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionLearningContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionLearningContract
}
from "./StrategicAwarenessEvolutionLearningContract";


import type {
    StrategicAwarenessEvolutionLearningContext
}
from "./StrategicAwarenessEvolutionLearningContext";


import type {
    StrategicAwarenessEvolutionLearningResult
}
from "./StrategicAwarenessEvolutionLearningResult";


export class StrategicAwarenessEvolutionLearningAdapter
implements StrategicAwarenessEvolutionLearningContract {


    analyzeLearning(
        context:
            StrategicAwarenessEvolutionLearningContext
    ):
        StrategicAwarenessEvolutionLearningResult {


        const insights = [

            ...context.learningSignals,

            ...context.governancePatterns

        ];



        return {


            learningId:
                "evolution-learning-001",


            insights,


            confidence:
                insights.length > 0
                    ? 0.8
                    : 0.0,


            requiresGovernanceReview:
                true

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionLearningAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessEvolutionLearningAdapter
}
from "../StrategicAwarenessEvolutionLearningAdapter";


describe(
    "MCK-126.23 Evolution Learning Intelligence",
    () => {


        it(
            "should generate learning insights without bypassing governance",
            () => {


                const adapter =
                    new StrategicAwarenessEvolutionLearningAdapter();



                const result =
                    adapter.analyzeLearning({

                        memoryId:
                            "memory-001",


                        learningSignals:
                            [
                                "evolution-memory"
                            ],


                        governancePatterns:
                            [
                                "governance-pattern"
                            ]

                    });



                expect(
                    result.insights.length
                )
                .toBe(2);


                expect(
                    result.requiresGovernanceReview
                )
                .toBe(true);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessEvolutionLearningIntelligence.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.23 EVOLUTION LEARNING INTELLIGENCE CREATED"
Write-Host "======================================================"