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
export interface StrategicAwarenessEvolutionExecutionContext {

    activationId:
        string;

    activationStatus:
        "ACTIVATED" | "BLOCKED";

    executionEvidence:
        string[];

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionExecutionContext.ts" `
-Encoding UTF8



@'
export interface StrategicAwarenessEvolutionExecutionResult {

    executionId:
        string;

    status:
        "PROPOSED" | "REJECTED";

    mutationAllowed:
        boolean;

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionExecutionResult.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionExecutionContext
}
from "./StrategicAwarenessEvolutionExecutionContext";


import type {
    StrategicAwarenessEvolutionExecutionResult
}
from "./StrategicAwarenessEvolutionExecutionResult";


export interface StrategicAwarenessEvolutionExecutionContract {


    evaluateExecution(
        context:
            StrategicAwarenessEvolutionExecutionContext
    ):
        StrategicAwarenessEvolutionExecutionResult;


}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionExecutionContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionExecutionContract
}
from "./StrategicAwarenessEvolutionExecutionContract";


import type {
    StrategicAwarenessEvolutionExecutionContext
}
from "./StrategicAwarenessEvolutionExecutionContext";


import type {
    StrategicAwarenessEvolutionExecutionResult
}
from "./StrategicAwarenessEvolutionExecutionResult";


export class StrategicAwarenessEvolutionExecutionIntelligenceAdapter
implements StrategicAwarenessEvolutionExecutionContract {


    evaluateExecution(
        context:
            StrategicAwarenessEvolutionExecutionContext
    ):
        StrategicAwarenessEvolutionExecutionResult {


        const executable =

            context.activationStatus === "ACTIVATED"
            &&
            context.executionEvidence.length > 0;



        return {

            executionId:
                "evolution-execution-001",

            status:
                executable
                    ? "PROPOSED"
                    : "REJECTED",

            mutationAllowed:
                false

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionExecutionIntelligenceAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessEvolutionExecutionIntelligenceAdapter
}
from "../StrategicAwarenessEvolutionExecutionIntelligenceAdapter";


describe(
    "MCK-126.16 Strategic Awareness Evolution Execution Intelligence",
    () => {


        it(
            "should create execution proposal without enabling mutation",
            () => {


                const adapter =
                    new StrategicAwarenessEvolutionExecutionIntelligenceAdapter();



                const result =
                    adapter.evaluateExecution({

                        activationId:
                            "evolution-activation-001",

                        activationStatus:
                            "ACTIVATED",

                        executionEvidence:
                            [
                                "execution-evidence"
                            ]

                    });



                expect(
                    result.status
                )
                .toBe(
                    "PROPOSED"
                );


                expect(
                    result.mutationAllowed
                )
                .toBe(false);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessEvolutionExecutionIntelligence.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.16 EVOLUTION EXECUTION INTELLIGENCE CREATED"
Write-Host "======================================================"