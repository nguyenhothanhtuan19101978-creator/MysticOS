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
export interface CivilizationCamera {

    cameraId:
        string;


    mode:
        string;

}
'@ | Set-Content `
"$root/CivilizationCamera.ts" `
-Encoding UTF8



@'
export interface CivilizationLighting {

    lightId:
        string;


    atmosphere:
        string;

}
'@ | Set-Content `
"$root/CivilizationLighting.ts" `
-Encoding UTF8



@'
export interface MysticOSCivilizationScene {

    sceneId:
        string;


    world:
        string;


    rendererStatus:
        string;

}
'@ | Set-Content `
"$root/MysticOSCivilizationScene.ts" `
-Encoding UTF8



@'
export class CivilizationWorldCanvas {


    initialize() {


        return {


            canvasId:
                "mysticos-civilization-world-canvas",


            renderer:
                "SPATIAL_READY",


            dimension:
                "3D"


        };

    }

}
'@ | Set-Content `
"$root/CivilizationWorldCanvas.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    CivilizationWorldCanvas
}
from "../CivilizationWorldCanvas";


describe(
    "MCK-CIV-VIS-003.1 Spatial Renderer Foundation",
    () => {


        it(
            "should initialize civilization spatial canvas",
            () => {


                const canvas =
                    new CivilizationWorldCanvas();



                const result =
                    canvas.initialize();



                expect(
                    result.dimension
                )
                .toBe(
                    "3D"
                );


                expect(
                    result.renderer
                )
                .toBe(
                    "SPATIAL_READY"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/CivilizationSpatialRenderer.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-CIV-VIS-003.1 COMPLETE"
Write-Host "MysticOS Civilization Spatial Renderer Foundation Created"
Write-Host "======================================================"