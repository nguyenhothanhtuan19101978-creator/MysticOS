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
export interface StrategicAwarenessEvolutionActivationContext {

    authorizationId:
        string;

    authorizationStatus:
        "AUTHORIZED" | "DENIED";

    activationEvidence:
        string[];

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionActivationContext.ts" `
-Encoding UTF8



@'
export interface StrategicAwarenessEvolutionActivationResult {

    activationId:
        string;

    status:
        "ACTIVATED" | "BLOCKED";

    constitutionMutationAllowed:
        boolean;

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionActivationResult.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionActivationContext
}
from "./StrategicAwarenessEvolutionActivationContext";


import type {
    StrategicAwarenessEvolutionActivationResult
}
from "./StrategicAwarenessEvolutionActivationResult";


export interface StrategicAwarenessEvolutionActivationContract {


    activate(
        context:
            StrategicAwarenessEvolutionActivationContext
    ):
        StrategicAwarenessEvolutionActivationResult;


}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionActivationContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionActivationContract
}
from "./StrategicAwarenessEvolutionActivationContract";


import type {
    StrategicAwarenessEvolutionActivationContext
}
from "./StrategicAwarenessEvolutionActivationContext";


import type {
    StrategicAwarenessEvolutionActivationResult
}
from "./StrategicAwarenessEvolutionActivationResult";


export class StrategicAwarenessEvolutionActivationAdapter
implements StrategicAwarenessEvolutionActivationContract {


    activate(
        context:
            StrategicAwarenessEvolutionActivationContext
    ):
        StrategicAwarenessEvolutionActivationResult {


        const allowed =

            context.authorizationStatus === "AUTHORIZED"
            &&
            context.activationEvidence.length > 0;



        return {

            activationId:
                "evolution-activation-001",

            status:
                allowed
                    ? "ACTIVATED"
                    : "BLOCKED",

            constitutionMutationAllowed:
                false

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionActivationAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessEvolutionActivationAdapter
}
from "../StrategicAwarenessEvolutionActivationAdapter";


describe(
    "MCK-126.15 Strategic Awareness Evolution Activation Boundary",
    () => {


        it(
            "should activate execution boundary without allowing constitution mutation",
            () => {


                const adapter =
                    new StrategicAwarenessEvolutionActivationAdapter();



                const result =
                    adapter.activate({

                        authorizationId:
                            "evolution-authorization-001",

                        authorizationStatus:
                            "AUTHORIZED",

                        activationEvidence:
                            [
                                "activation-evidence"
                            ]

                    });



                expect(
                    result.status
                )
                .toBe(
                    "ACTIVATED"
                );


                expect(
                    result.constitutionMutationAllowed
                )
                .toBe(false);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessEvolutionActivationBoundary.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.15 EVOLUTION ACTIVATION BOUNDARY CREATED"
Write-Host "======================================================"