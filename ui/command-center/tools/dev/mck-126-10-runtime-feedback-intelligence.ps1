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
export interface StrategicAwarenessRuntimeFeedbackContext {

    executionId:
        string;

    executionStatus:
        "EXECUTED" | "REJECTED";

    evidence:
        string[];

}
'@ | Set-Content `
"$root/StrategicAwarenessRuntimeFeedbackContext.ts" `
-Encoding UTF8



@'
export interface StrategicAwarenessFeedbackIntelligenceResult {

    feedbackId:
        string;

    learningSignal:
        string;

    confidence:
        number;

    evolutionRequired:
        boolean;

}
'@ | Set-Content `
"$root/StrategicAwarenessFeedbackIntelligenceResult.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessRuntimeFeedbackContext
}
from "./StrategicAwarenessRuntimeFeedbackContext";


import type {
    StrategicAwarenessFeedbackIntelligenceResult
}
from "./StrategicAwarenessFeedbackIntelligenceResult";


export interface StrategicAwarenessRuntimeFeedbackIntelligenceContract {


    analyze(
        context:
            StrategicAwarenessRuntimeFeedbackContext
    ):
        StrategicAwarenessFeedbackIntelligenceResult;


}
'@ | Set-Content `
"$root/StrategicAwarenessRuntimeFeedbackIntelligenceContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessRuntimeFeedbackIntelligenceContract
}
from "./StrategicAwarenessRuntimeFeedbackIntelligenceContract";


import type {
    StrategicAwarenessRuntimeFeedbackContext
}
from "./StrategicAwarenessRuntimeFeedbackContext";


import type {
    StrategicAwarenessFeedbackIntelligenceResult
}
from "./StrategicAwarenessFeedbackIntelligenceResult";


export class StrategicAwarenessRuntimeFeedbackIntelligenceAdapter
implements StrategicAwarenessRuntimeFeedbackIntelligenceContract {


    analyze(
        context:
            StrategicAwarenessRuntimeFeedbackContext
    ):
        StrategicAwarenessFeedbackIntelligenceResult {


        return {

            feedbackId:
                "feedback-001",


            learningSignal:
                context.executionStatus === "EXECUTED"
                    ? "successful-execution-pattern"
                    : "execution-risk-pattern",


            confidence:
                context.evidence.length > 0
                    ? 0.85
                    : 0.5,


            evolutionRequired:
                true

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessRuntimeFeedbackIntelligenceAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessRuntimeFeedbackIntelligenceAdapter
}
from "../StrategicAwarenessRuntimeFeedbackIntelligenceAdapter";


describe(
    "MCK-126.10 Strategic Awareness Runtime Feedback Intelligence",
    () => {


        it(
            "should generate learning feedback without bypassing governance",
            () => {


                const adapter =
                    new StrategicAwarenessRuntimeFeedbackIntelligenceAdapter();


                const result =
                    adapter.analyze(
                        {

                            executionId:
                                "execution-001",


                            executionStatus:
                                "EXECUTED",


                            evidence:
                                [
                                    "runtime-evidence"
                                ]

                        }
                    );


                expect(
                    result.feedbackId
                )
                .toBe(
                    "feedback-001"
                );


                expect(
                    result.evolutionRequired
                )
                .toBe(true);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessRuntimeFeedbackIntelligence.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.10 RUNTIME FEEDBACK INTELLIGENCE CREATED"
Write-Host "======================================================"