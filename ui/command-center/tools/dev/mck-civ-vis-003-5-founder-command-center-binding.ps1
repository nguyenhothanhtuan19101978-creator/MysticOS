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
import {
    MysticOSCivilizationViewport
}
from "../../civilization/spatial/MysticOSCivilizationViewport";


export function FounderCivilizationSurface() {


    return (

        <section
            data-testid="founder-civilization-surface"
        >

            <MysticOSCivilizationViewport />

        </section>

    );

}
'@ | Set-Content `
"$root/FounderCivilizationSurface.tsx" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    FounderCivilizationSurface
}
from "../FounderCivilizationSurface";


describe(
    "MCK-CIV-VIS-003.5 Founder Command Center Spatial UI Binding",
    () => {


        it(
            "should bind civilization surface into founder UI",
            () => {


                const surface =
                    FounderCivilizationSurface();



                expect(
                    surface.props["data-testid"]
                )
                .toBe(
                    "founder-civilization-surface"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/FounderCivilizationSurface.test.tsx" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-CIV-VIS-003.5 COMPLETE"
Write-Host "Founder Command Center Spatial UI Binding Created"
Write-Host "======================================================"