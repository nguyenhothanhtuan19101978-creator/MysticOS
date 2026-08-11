$ErrorActionPreference = "Stop"

$root = "src/ui/civilization"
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
export interface MysticOSCivilizationObservatoryState {

    title:
        string;


    civilizationStatus:
        string;


    awareness:
        string;


    governance:
        string;


    evolution:
        string;


    intelligenceFlow:
        string[];

}
'@ | Set-Content `
"$root/MysticOSCivilizationObservatoryState.ts" `
-Encoding UTF8



@'
import type {
    MysticOSCivilizationObservatoryState
}
from "./MysticOSCivilizationObservatoryState";


export class MysticOSCivilizationObservatorySurface {


    render():

        MysticOSCivilizationObservatoryState {


        return {


            title:
                "🏛 MysticOS Civilization Observatory",


            civilizationStatus:
                "STABLE",


            awareness:
                "ACTIVE",


            governance:
                "PROTECTED",


            evolution:
                "OBSERVING",


            intelligenceFlow:
                [

                    "Strategic Awareness",

                    "Decision Intelligence",

                    "Evidence Ledger",

                    "Memory Intelligence",

                    "Learning Intelligence",

                    "Recommendation Intelligence"

                ]


        };

    }

}
'@ | Set-Content `
"$root/MysticOSCivilizationObservatorySurface.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    MysticOSCivilizationObservatorySurface
}
from "../MysticOSCivilizationObservatorySurface";


describe(
    "MCK-CIV-VIS-001.4 MysticOS Civilization Observatory Surface",
    () => {


        it(
            "should expose civilization observatory surface",
            () => {


                const surface =
                    new MysticOSCivilizationObservatorySurface();


                const view =
                    surface.render();



                expect(
                    view.title
                )
                .toBe(
                    "🏛 MysticOS Civilization Observatory"
                );


                expect(
                    view.intelligenceFlow.length
                )
                .toBe(
                    6
                );


                expect(
                    view.governance
                )
                .toBe(
                    "PROTECTED"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/MysticOSCivilizationObservatorySurface.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-CIV-VIS-001.4 COMPLETE"
Write-Host "MysticOS Civilization Observatory Surface Created"
Write-Host "======================================================"