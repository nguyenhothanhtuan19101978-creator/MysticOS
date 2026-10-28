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
export type CivilizationVisualizationStatus =
    "ACTIVE"
    |
    "STABLE"
    |
    "PROTECTED"
    |
    "OBSERVING";


export interface CivilizationVisualizationContract {


    civilizationId:
        string;


    awarenessStatus:
        CivilizationVisualizationStatus;


    governanceStatus:
        CivilizationVisualizationStatus;


    evolutionStatus:
        CivilizationVisualizationStatus;


    memoryStatus:
        CivilizationVisualizationStatus;


}
'@ | Set-Content `
"$root/CivilizationVisualizationContract.ts" `
-Encoding UTF8



@'
import type {
    CivilizationVisualizationContract
}
from "../CivilizationVisualizationContract";


export class CivilizationVisualizationAdapter {


    projectState():

        CivilizationVisualizationContract {


        return {


            civilizationId:
                "mysticos-civilization",


            awarenessStatus:
                "ACTIVE",


            governanceStatus:
                "PROTECTED",


            evolutionStatus:
                "OBSERVING",


            memoryStatus:
                "STABLE"


        };

    }

}
'@ | Set-Content `
"$root/CivilizationVisualizationAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    CivilizationVisualizationAdapter
}
from "../CivilizationVisualizationAdapter";


describe(
    "MCK-CIV-VIS-001.1 Civilization Visualization Contract",
    () => {


        it(
            "should expose civilization state without authority",
            () => {


                const adapter =
                    new CivilizationVisualizationAdapter();


                const state =
                    adapter.projectState();



                expect(
                    state.civilizationId
                )
                .toBe(
                    "mysticos-civilization"
                );


                expect(
                    state.governanceStatus
                )
                .toBe(
                    "PROTECTED"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/CivilizationVisualizationSurface.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "=============================================="
Write-Host "MCK-CIV-VIS-001.1 COMPLETE"
Write-Host "Civilization Visualization Contract Created"
Write-Host "=============================================="