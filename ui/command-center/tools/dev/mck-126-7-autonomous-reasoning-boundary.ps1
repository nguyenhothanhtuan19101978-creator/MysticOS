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
export interface StrategicAwarenessReasoningContext {

    awarenessId:
        string;

    signals:
        string[];

    historicalEvidence:
        string[];

}
'@ | Set-Content `
"$root/StrategicAwarenessReasoningContext.ts" `
-Encoding UTF8



@'
export interface StrategicAwarenessReasoningResult {

    insightId:
        string;

    hypothesis:
        string;

    confidence:
        number;

    governanceRequired:
        boolean;

}
'@ | Set-Content `
"$root/StrategicAwarenessReasoningResult.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessReasoningContext
}
from "./StrategicAwarenessReasoningContext";


import type {
    StrategicAwarenessReasoningResult
}
from "./StrategicAwarenessReasoningResult";


export interface StrategicAwarenessAutonomousReasoningContract {


    reason(
        context:
            StrategicAwarenessReasoningContext
    ):
        StrategicAwarenessReasoningResult;


}
'@ | Set-Content `
"$root/StrategicAwarenessAutonomousReasoningContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessAutonomousReasoningContract
}
from "./StrategicAwarenessAutonomousReasoningContract";


import type {
    StrategicAwarenessReasoningContext
}
from "./StrategicAwarenessReasoningContext";


import type {
    StrategicAwarenessReasoningResult
}
from "./StrategicAwarenessReasoningResult";


export class StrategicAwarenessAutonomousReasoningAdapter
implements StrategicAwarenessAutonomousReasoningContract {


    reason(
        context:
            StrategicAwarenessReasoningContext
    ):
        StrategicAwarenessReasoningResult {


        return {

            insightId:
                "reasoning-insight-001",


            hypothesis:
                context.signals.join(
                    "-"
                ),


            confidence:
                context.historicalEvidence.length > 0
                    ? 0.8
                    : 0.5,


            governanceRequired:
                true

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessAutonomousReasoningAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessAutonomousReasoningAdapter
}
from "../StrategicAwarenessAutonomousReasoningAdapter";


describe(
    "MCK-126.7 Strategic Awareness Autonomous Reasoning Boundary",
    () => {


        it(
            "should generate insight without bypassing governance",
            () => {


                const adapter =
                    new StrategicAwarenessAutonomousReasoningAdapter();


                const result =
                    adapter.reason(
                        {

                            awarenessId:
                                "strategic-awareness-runtime",


                            signals:
                                [
                                    "civilization-pattern"
                                ],


                            historicalEvidence:
                                [
                                    "memory-record"
                                ]

                        }
                    );


                expect(
                    result.insightId
                )
                .toBe(
                    "reasoning-insight-001"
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
"$testRoot/StrategicAwarenessAutonomousReasoning.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.7 AUTONOMOUS REASONING BOUNDARY CREATED"
Write-Host "======================================================"