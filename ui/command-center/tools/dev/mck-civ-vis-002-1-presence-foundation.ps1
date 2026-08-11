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
export interface CivilizationPresenceState {

    identity:
        string;


    presence:
        string;


    awareness:
        string;


    atmosphere:
        string;


    observation:
        string;

}
'@ | Set-Content `
"$root/CivilizationPresenceState.ts" `
-Encoding UTF8



@'
import type {
    CivilizationPresenceState
}
from "./CivilizationPresenceState";


export class CivilizationPresenceAdapter {


    project():

        CivilizationPresenceState {


        return {


            identity:
                "MysticOS Civilization",


            presence:
                "ACTIVE",


            awareness:
                "AWAKE",


            atmosphere:
                "STABLE",


            observation:
                "FOUNDER_VISIBLE"


        };

    }

}
'@ | Set-Content `
"$root/CivilizationPresenceAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    CivilizationPresenceAdapter
}
from "../CivilizationPresenceAdapter";


describe(
    "MCK-CIV-VIS-002.1 Civilization Presence Foundation",
    () => {


        it(
            "should project MysticOS civilization presence",
            () => {


                const adapter =
                    new CivilizationPresenceAdapter();


                const presence =
                    adapter.project();



                expect(
                    presence.identity
                )
                .toBe(
                    "MysticOS Civilization"
                );


                expect(
                    presence.presence
                )
                .toBe(
                    "ACTIVE"
                );


                expect(
                    presence.observation
                )
                .toBe(
                    "FOUNDER_VISIBLE"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/CivilizationPresence.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-CIV-VIS-002.1 COMPLETE"
Write-Host "Civilization Presence Foundation Created"
Write-Host "======================================================"