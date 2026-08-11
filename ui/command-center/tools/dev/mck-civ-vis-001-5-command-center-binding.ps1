$ErrorActionPreference = "Stop"

$root = "src/ui/founder/civilization"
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
export interface MysticOSCivCommandCenterSurface {

    surfaceId:
        string;


    title:
        string;


    observationMode:
        string;


    civilizationModule:
        string;

}
'@ | Set-Content `
"$root/MysticOSCivCommandCenterSurface.ts" `
-Encoding UTF8



@'
import type {
    MysticOSCivCommandCenterSurface
}
from "./MysticOSCivCommandCenterSurface";


export class MysticOSCivCommandCenterBinding {


    bind():

        MysticOSCivCommandCenterSurface {


        return {


            surfaceId:
                "founder-civilization-observatory",


            title:
                "🏛 MysticOS Civilization Observatory",


            observationMode:
                "FOUNDER_OBSERVATION",


            civilizationModule:
                "MysticOS Civilization Visualization"


        };

    }

}
'@ | Set-Content `
"$root/MysticOSCivCommandCenterBinding.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    MysticOSCivCommandCenterBinding
}
from "../MysticOSCivCommandCenterBinding";


describe(
    "MCK-CIV-VIS-001.5 Command Center Binding",
    () => {


        it(
            "should bind civilization observatory into founder command center",
            () => {


                const binding =
                    new MysticOSCivCommandCenterBinding();


                const surface =
                    binding.bind();



                expect(
                    surface.surfaceId
                )
                .toBe(
                    "founder-civilization-observatory"
                );


                expect(
                    surface.observationMode
                )
                .toBe(
                    "FOUNDER_OBSERVATION"
                );


                expect(
                    surface.civilizationModule
                )
                .toBe(
                    "MysticOS Civilization Visualization"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/MysticOSCivCommandCenterBinding.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-CIV-VIS-001.5 COMPLETE"
Write-Host "MysticOS Civilization Command Center Binding Created"
Write-Host "======================================================"