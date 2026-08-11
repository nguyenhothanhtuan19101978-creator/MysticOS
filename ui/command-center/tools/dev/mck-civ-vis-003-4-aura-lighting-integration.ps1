$ErrorActionPreference = "Stop"

$root = "src/ui/civilization/spatial"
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
export interface CivilizationAuraLightingState {

    lightingId:
        string;


    source:
        string;


    atmosphere:
        string;


    intensity:
        string;


    status:
        string;

}
'@ | Set-Content `
"$root/CivilizationAuraLightingState.ts" `
-Encoding UTF8



@'
import type {
    CivilizationAuraLightingState
}
from "./CivilizationAuraLightingState";


export class CivilizationAuraLightingAdapter {


    activate():

        CivilizationAuraLightingState {


        return {


            lightingId:
                "mysticos-civilization-aura-light",


            source:
                "CIVILIZATION_AWARENESS_FIELD",


            atmosphere:
                "HARMONIZED_GOLDEN_AMBIENCE",


            intensity:
                "MEDIUM",


            status:
                "ACTIVE"


        };

    }

}
'@ | Set-Content `
"$root/CivilizationAuraLightingAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    CivilizationAuraLightingAdapter
}
from "../CivilizationAuraLightingAdapter";


describe(
    "MCK-CIV-VIS-003.4 Aura Lighting Integration",
    () => {


        it(
            "should activate civilization aura lighting",
            () => {


                const adapter =
                    new CivilizationAuraLightingAdapter();



                const lighting =
                    adapter.activate();



                expect(
                    lighting.lightingId
                )
                .toBe(
                    "mysticos-civilization-aura-light"
                );


                expect(
                    lighting.status
                )
                .toBe(
                    "ACTIVE"
                );


                expect(
                    lighting.atmosphere
                )
                .toBe(
                    "HARMONIZED_GOLDEN_AMBIENCE"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/CivilizationAuraLighting.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-CIV-VIS-003.4 COMPLETE"
Write-Host "Aura Lighting Integration Created"
Write-Host "======================================================"