$ErrorActionPreference = "Stop"

$root = "src/ui/civilization/temple"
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
export interface MysticTempleExperienceState {

    templeId:
        string;

    presence:
        string;

    atmosphere:
        string;

    intelligence:
        string;

    status:
        string;

}
'@ | Set-Content `
"$root/MysticTempleExperienceState.ts" `
-Encoding UTF8



@'
export function MysticTempleCore() {

    return (

        <section
            data-testid="mystic-temple-core"
        >

            🏛 Mystic Temple Core

        </section>

    );

}
'@ | Set-Content `
"$root/MysticTempleCore.tsx" `
-Encoding UTF8



@'
export function MysticTemplePresence() {

    return (

        <section
            data-testid="mystic-temple-presence"
        >

            ✦ Temple Presence Aura

        </section>

    );

}
'@ | Set-Content `
"$root/MysticTemplePresence.tsx" `
-Encoding UTF8



@'
export function MysticTempleAtmosphere() {

    return (

        <section
            data-testid="mystic-temple-atmosphere"
        >

            ◉ Living Atmosphere

        </section>

    );

}
'@ | Set-Content `
"$root/MysticTempleAtmosphere.tsx" `
-Encoding UTF8



@'
import {
    MysticTempleCore
}
from "./MysticTempleCore";


import {
    MysticTemplePresence
}
from "./MysticTemplePresence";


import {
    MysticTempleAtmosphere
}
from "./MysticTempleAtmosphere";


export function MysticTempleExperience() {


    return (

        <main
            data-testid="mystic-temple-experience"
        >

            <MysticTempleCore />

            <MysticTemplePresence />

            <MysticTempleAtmosphere />

        </main>

    );

}
'@ | Set-Content `
"$root/MysticTempleExperience.tsx" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";

import {
    MysticTempleExperience
}
from "../MysticTempleExperience";


describe(
    "MCK-CIV-VIS-004 Mystic Temple Spatial Experience",
    () => {


        it(
            "should compose MysticOS temple experience",
            () => {


                const temple =
                    MysticTempleExperience();



                expect(
                    temple.props["data-testid"]
                )
                .toBe(
                    "mystic-temple-experience"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/MysticTempleExperience.test.tsx" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-CIV-VIS-004 COMPLETE"
Write-Host "Mystic Temple Spatial Experience Layer Created"
Write-Host "======================================================"