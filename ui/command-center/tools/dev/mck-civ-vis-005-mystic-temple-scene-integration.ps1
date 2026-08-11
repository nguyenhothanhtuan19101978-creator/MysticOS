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
export interface MysticTempleSceneBindingState {

    sceneId:
        string;


    templeId:
        string;


    binding:
        string;


    status:
        string;

}
'@ | Set-Content `
"$root/MysticTempleSceneBindingState.ts" `
-Encoding UTF8



@'
import {
    MysticTempleExperience
}
from "../temple/MysticTempleExperience";


export function CivilizationTempleNode() {


    return (

        <section
            data-testid="civilization-temple-node"
        >

            <MysticTempleExperience />

        </section>

    );

}
'@ | Set-Content `
"$root/CivilizationTempleNode.tsx" `
-Encoding UTF8



@'
import {
    CivilizationTempleNode
}
from "./CivilizationTempleNode";


export function MysticTempleSceneBinding() {


    return (

        <section
            data-testid="mystic-temple-scene-binding"
        >

            <CivilizationTempleNode />

        </section>

    );

}
'@ | Set-Content `
"$root/MysticTempleSceneBinding.tsx" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    MysticTempleSceneBinding
}
from "../MysticTempleSceneBinding";


describe(
    "MCK-CIV-VIS-005 Mystic Temple Spatial Scene Integration",
    () => {


        it(
            "should bind Mystic Temple into civilization scene",
            () => {


                const scene =
                    MysticTempleSceneBinding();



                expect(
                    scene.props["data-testid"]
                )
                .toBe(
                    "mystic-temple-scene-binding"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/MysticTempleSceneIntegration.test.tsx" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-CIV-VIS-005 COMPLETE"
Write-Host "Mystic Temple Spatial Scene Integration Created"
Write-Host "======================================================"