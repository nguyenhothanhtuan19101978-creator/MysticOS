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
import type {
    StrategicAwarenessReport
}
from "./StrategicAwarenessRuntimeContract";


export interface StrategicAwarenessRuntimeActivationContract {

    activate(
        runtimeContext: unknown
    ): StrategicAwarenessReport;

}
'@ | Set-Content `
"$root/StrategicAwarenessRuntimeActivationContract.ts" `
-Encoding UTF8


@'
import type {
    StrategicAwarenessReport
}
from "./StrategicAwarenessRuntimeContract";

import type {
    StrategicAwarenessRuntimeBindingAdapter
}
from "./StrategicAwarenessRuntimeBindingAdapter";


import type {
    StrategicAwarenessRuntimeActivationContract
}
from "./StrategicAwarenessRuntimeActivationContract";


export class StrategicAwarenessRuntimeActivationGate
implements StrategicAwarenessRuntimeActivationContract {


    private readonly adapter:
        StrategicAwarenessRuntimeBindingAdapter;


    constructor(
        adapter:
            StrategicAwarenessRuntimeBindingAdapter
    ){

        this.adapter = adapter;

    }


    activate(
        runtimeContext: unknown
    ): StrategicAwarenessReport {

        return this.adapter.observe(
            runtimeContext
        );

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessRuntimeActivationGate.ts" `
-Encoding UTF8


@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessIntelligenceEngine
}
from "../StrategicAwarenessIntelligenceEngine";


import {
    StrategicAwarenessRuntimeBindingAdapter
}
from "../StrategicAwarenessRuntimeBindingAdapter";


import {
    StrategicAwarenessRuntimeActivationGate
}
from "../StrategicAwarenessRuntimeActivationGate";


describe(
    "MCK-126.6.6.5 Strategic Awareness Runtime Activation Gate",
    () => {


        it(
            "should activate awareness without bypassing governance",
            () => {


                const engine =
                    new StrategicAwarenessIntelligenceEngine();


                const adapter =
                    new StrategicAwarenessRuntimeBindingAdapter(
                        engine
                    );


                const gate =
                    new StrategicAwarenessRuntimeActivationGate(
                        adapter
                    );


                const result =
                    gate.activate(
                        {
                            civilization:
                                "runtime-context"
                        }
                    );


                expect(
                    result.awarenessId
                )
                .toBe(
                    "strategic-awareness-runtime"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessRuntimeActivationGate.test.ts" `
-Encoding UTF8


Write-Host ""
Write-Host "=============================================="
Write-Host "MCK-126.6.6.5 RUNTIME ACTIVATION GATE CREATED"
Write-Host "=============================================="