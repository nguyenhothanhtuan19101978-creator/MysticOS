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
export interface StrategicAwarenessExecutionContext {

    decisionId:
        string;

    authorizationStatus:
        "AUTHORIZED" | "BLOCKED";

    executionTarget:
        string;

}
'@ | Set-Content `
"$root/StrategicAwarenessExecutionContext.ts" `
-Encoding UTF8



@'
export interface StrategicAwarenessExecutionResult {

    executionId:
        string;

    status:
        "EXECUTED" | "REJECTED";

    evidenceCreated:
        boolean;

}
'@ | Set-Content `
"$root/StrategicAwarenessExecutionResult.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessExecutionContext
}
from "./StrategicAwarenessExecutionContext";


import type {
    StrategicAwarenessExecutionResult
}
from "./StrategicAwarenessExecutionResult";


export interface StrategicAwarenessDecisionExecutionBoundaryContract {


    execute(
        context:
            StrategicAwarenessExecutionContext
    ):
        StrategicAwarenessExecutionResult;


}
'@ | Set-Content `
"$root/StrategicAwarenessDecisionExecutionBoundaryContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessDecisionExecutionBoundaryContract
}
from "./StrategicAwarenessDecisionExecutionBoundaryContract";


import type {
    StrategicAwarenessExecutionContext
}
from "./StrategicAwarenessExecutionContext";


import type {
    StrategicAwarenessExecutionResult
}
from "./StrategicAwarenessExecutionResult";


export class StrategicAwarenessDecisionExecutionBoundaryAdapter
implements StrategicAwarenessDecisionExecutionBoundaryContract {


    execute(
        context:
            StrategicAwarenessExecutionContext
    ):
        StrategicAwarenessExecutionResult {


        if (
            context.authorizationStatus ===
            "AUTHORIZED"
        ) {

            return {

                executionId:
                    "execution-001",

                status:
                    "EXECUTED",

                evidenceCreated:
                    true

            };

        }


        return {

            executionId:
                "execution-blocked",

            status:
                "REJECTED",

            evidenceCreated:
                false

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessDecisionExecutionBoundaryAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessDecisionExecutionBoundaryAdapter
}
from "../StrategicAwarenessDecisionExecutionBoundaryAdapter";


describe(
    "MCK-126.9 Strategic Awareness Decision Execution Boundary",
    () => {


        it(
            "should execute only authorized decisions",
            () => {


                const adapter =
                    new StrategicAwarenessDecisionExecutionBoundaryAdapter();


                const result =
                    adapter.execute(
                        {

                            decisionId:
                                "authorized-decision-001",


                            authorizationStatus:
                                "AUTHORIZED",


                            executionTarget:
                                "civilization-runtime"

                        }
                    );


                expect(
                    result.status
                )
                .toBe(
                    "EXECUTED"
                );


                expect(
                    result.evidenceCreated
                )
                .toBe(true);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessDecisionExecutionBoundary.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.9 DECISION EXECUTION BOUNDARY CREATED"
Write-Host "======================================================"