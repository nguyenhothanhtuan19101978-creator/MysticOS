$path = "src/core/world/constitution/strategic-awareness/tests"

New-Item `
$path `
-ItemType Directory `
-Force | Out-Null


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


describe(
    "MCK-126.6.6.4 Strategic Awareness Governance Boundary",
    () => {


        it(
            "should only observe and not bypass governance",
            () => {


                const engine =
                    new StrategicAwarenessIntelligenceEngine();


                const adapter =
                    new StrategicAwarenessRuntimeBindingAdapter(
                        engine
                    );


                const result =
                    adapter.observe(
                        {
                            civilization:
                                "test-state"
                        }
                    );


                expect(
                    result.awarenessId
                )
                .toBe(
                    "strategic-awareness-runtime"
                );


                expect(
                    result.confidence
                )
                .toBe(0);


            }
        );


    }
);
'@ | Set-Content `
"$path/StrategicAwarenessGovernanceBoundaryIntegrationTest.ts" `
-Encoding UTF8


Write-Host ""
Write-Host "================================="
Write-Host "MCK-126.6.6.4 GOVERNANCE TEST CREATED"
Write-Host "================================="