$ErrorActionPreference = "Stop"

$root = "src/core/ui/civilization"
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
export interface CivilizationVisualizationState {

    civilizationId:
        string;


    awareness:
        string;


    governance:
        string;


    evolution:
        string;


    memory:
        string;


    learning:
        string;


    observationTimestamp:
        string;

}
'@ | Set-Content `
"$root/CivilizationVisualizationState.ts" `
-Encoding UTF8



@'
import type {
    CivilizationVisualizationState
}
from "./CivilizationVisualizationState";


export class CivilizationStateProjectionAdapter {


    project():

        CivilizationVisualizationState {


        return {


            civilizationId:
                "mysticos-civilization",


            awareness:
                "ACTIVE",


            governance:
                "PROTECTED",


            evolution:
                "OBSERVING",


            memory:
                "STABLE",


            learning:
                "ADAPTIVE",


            observationTimestamp:
                new Date().toISOString()


        };

    }

}
'@ | Set-Content `
"$root/CivilizationStateProjectionAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    CivilizationStateProjectionAdapter
}
from "../CivilizationStateProjectionAdapter";


describe(
    "MCK-CIV-VIS-001.2 Civilization State Projection",
    () => {


        it(
            "should project civilization intelligence state",
            () => {


                const adapter =
                    new CivilizationStateProjectionAdapter();



                const state =
                    adapter.project();



                expect(
                    state.civilizationId
                )
                .toBe(
                    "mysticos-civilization"
                );


                expect(
                    state.governance
                )
                .toBe(
                    "PROTECTED"
                );


                expect(
                    state.evolution
                )
                .toBe(
                    "OBSERVING"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/CivilizationStateProjection.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-CIV-VIS-001.2 COMPLETE"
Write-Host "Civilization State Projection Layer Created"
Write-Host "======================================================"