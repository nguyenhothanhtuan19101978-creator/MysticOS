$ErrorActionPreference = "Stop"

$root = "src/ui/civilization/living-space"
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
export interface CivilizationAuraState {

    auraId:
        string;


    awarenessField:
        string;


    stabilityField:
        string;


    evolutionField:
        string;


    atmosphere:
        string;


    intensity:
        string;

}
'@ | Set-Content `
"$root/CivilizationAuraState.ts" `
-Encoding UTF8



@'
import type {
    CivilizationAuraState
}
from "./CivilizationAuraState";


export class CivilizationAuraAdapter {


    project():

        CivilizationAuraState {


        return {


            auraId:
                "mysticos-civilization-aura",


            awarenessField:
                "ACTIVE",


            stabilityField:
                "STABLE",


            evolutionField:
                "EVOLVING",


            atmosphere:
                "HARMONIZED",


            intensity:
                "MEDIUM"


        };

    }

}
'@ | Set-Content `
"$root/CivilizationAuraAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    CivilizationAuraAdapter
}
from "../CivilizationAuraAdapter";


describe(
    "MCK-CIV-VIS-002.2 Civilization Aura Layer",
    () => {


        it(
            "should project MysticOS civilization aura",
            () => {


                const adapter =
                    new CivilizationAuraAdapter();


                const aura =
                    adapter.project();



                expect(
                    aura.auraId
                )
                .toBe(
                    "mysticos-civilization-aura"
                );


                expect(
                    aura.atmosphere
                )
                .toBe(
                    "HARMONIZED"
                );


                expect(
                    aura.intensity
                )
                .toBe(
                    "MEDIUM"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/CivilizationAura.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-CIV-VIS-002.2 COMPLETE"
Write-Host "Civilization Aura Layer Created"
Write-Host "======================================================"