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
import React from "react";


export interface CivilizationWorldCanvasProps {

    mode?:
        string;

}


export function CivilizationWorldCanvas(
    {
        mode = "3D"
    }: CivilizationWorldCanvasProps
) {


    return (

        <section
            data-testid="civilization-world-canvas"
            data-mode={mode}
        >

            🏛 MysticOS Civilization Spatial Surface

        </section>

    );

}
'@ | Set-Content `
"$root/CivilizationWorldCanvas.tsx" `
-Encoding UTF8



@'
import React from "react";

import {
    CivilizationWorldCanvas
}
from "./CivilizationWorldCanvas";


export function MysticOSCivilizationViewport() {


    return (

        <main
            data-testid="mysticos-civilization-viewport"
        >

            <CivilizationWorldCanvas />

        </main>

    );

}
'@ | Set-Content `
"$root/MysticOSCivilizationViewport.tsx" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";

import {
    CivilizationWorldCanvas
}
from "../CivilizationWorldCanvas";


describe(
    "MCK-CIV-VIS-003.2 Civilization World Canvas React Mount",
    () => {


        it(
            "should expose civilization spatial canvas",
            () => {


                const result =
                    CivilizationWorldCanvas(
                        {
                            mode:
                                "3D"
                        }
                    );


                expect(
                    result.props["data-mode"]
                )
                .toBe(
                    "3D"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/CivilizationWorldCanvasMount.test.tsx" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-CIV-VIS-003.2 COMPLETE"
Write-Host "Civilization World Canvas React Mount Created"
Write-Host "======================================================"