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
export interface CivilizationSceneComposition {

    sceneId:
        string;


    temple:
        string;


    aura:
        string;


    intelligence:
        string;


    status:
        string;

}
'@ | Set-Content `
"$root/CivilizationSceneComposition.ts" `
-Encoding UTF8



@'
import type {
    CivilizationSceneComposition
}
from "./CivilizationSceneComposition";


export class MysticOSCivilizationScene {


    compose():

        CivilizationSceneComposition {


        return {


            sceneId:
                "mysticos-civilization-main-scene",


            temple:
                "MYSTIC_TEMPLE_CORE",


            aura:
                "CIVILIZATION_AURA_FIELD",


            intelligence:
                "LIVING_INTELLIGENCE_NODES",


            status:
                "COMPOSED"


        };

    }

}
'@ | Set-Content `
"$root/MysticOSCivilizationScene.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    MysticOSCivilizationScene
}
from "../MysticOSCivilizationScene";


describe(
    "MCK-CIV-VIS-003.3 Civilization Scene Composition",
    () => {


        it(
            "should compose MysticOS civilization scene",
            () => {


                const scene =
                    new MysticOSCivilizationScene();



                const result =
                    scene.compose();



                expect(
                    result.sceneId
                )
                .toBe(
                    "mysticos-civilization-main-scene"
                );


                expect(
                    result.status
                )
                .toBe(
                    "COMPOSED"
                );


                expect(
                    result.temple
                )
                .toBe(
                    "MYSTIC_TEMPLE_CORE"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/CivilizationSceneComposition.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-CIV-VIS-003.3 COMPLETE"
Write-Host "Civilization Scene Composition Created"
Write-Host "======================================================"