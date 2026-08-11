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


export interface StrategicAwarenessDecisionSurfaceContract {

    project(
        report: StrategicAwarenessReport
    ): StrategicAwarenessDecisionSurfaceState;

}


export interface StrategicAwarenessDecisionSurfaceState {

    surfaceId: string;

    awareness:
        StrategicAwarenessReport;

    recommendations:
        string[];

    governanceRequired:
        boolean;

}
'@ | Set-Content `
"$root/StrategicAwarenessDecisionSurfaceContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessReport
}
from "./StrategicAwarenessRuntimeContract";


import type {
    StrategicAwarenessDecisionSurfaceContract,
    StrategicAwarenessDecisionSurfaceState
}
from "./StrategicAwarenessDecisionSurfaceContract";


export class StrategicAwarenessDecisionSurfaceAdapter
implements StrategicAwarenessDecisionSurfaceContract {


    project(
        report: StrategicAwarenessReport
    ): StrategicAwarenessDecisionSurfaceState {


        return {

            surfaceId:
                "strategic-awareness-decision-surface",

            awareness:
                report,

            recommendations:
                [],

            governanceRequired:
                true

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessDecisionSurfaceAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessDecisionSurfaceAdapter
}
from "../StrategicAwarenessDecisionSurfaceAdapter";


describe(
    "MCK-126.6.6.6 Strategic Awareness Decision Intelligence Surface",
    () => {


        it(
            "should expose intelligence without bypassing governance",
            () => {


                const adapter =
                    new StrategicAwarenessDecisionSurfaceAdapter();


                const surface =
                    adapter.project(
                        {
                            awarenessId:
                                "strategic-awareness-runtime",

                            confidence:
                                0
                        }
                    );


                expect(
                    surface.surfaceId
                )
                .toBe(
                    "strategic-awareness-decision-surface"
                );


                expect(
                    surface.governanceRequired
                )
                .toBe(true);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessDecisionSurface.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "================================================"
Write-Host "MCK-126.6.6.6 DECISION INTELLIGENCE SURFACE CREATED"
Write-Host "================================================"