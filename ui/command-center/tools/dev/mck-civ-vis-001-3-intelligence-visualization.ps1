$ErrorActionPreference = "Stop"

$root = "src/core/ui/civilization"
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
export interface CivilizationIntelligenceFlow {

    flowId:
        string;


    stages:
        string[];


    currentStage:
        string;


    intelligenceStatus:
        string;

}
'@ | Set-Content `
"$root/CivilizationIntelligenceFlow.ts" `
-Encoding UTF8



@'
import type {
    CivilizationIntelligenceFlow
}
from "./CivilizationIntelligenceFlow";


export class CivilizationIntelligenceVisualizationAdapter {


    visualize():

        CivilizationIntelligenceFlow {


        return {


            flowId:
                "mysticos-intelligence-flow",


            stages:
                [

                    "Strategic Awareness",

                    "Decision Intelligence",

                    "Evidence Ledger",

                    "Memory Intelligence",

                    "Learning Intelligence",

                    "Recommendation Intelligence"

                ],


            currentStage:
                "Strategic Awareness",


            intelligenceStatus:
                "ACTIVE"


        };

    }

}
'@ | Set-Content `
"$root/CivilizationIntelligenceVisualizationAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    CivilizationIntelligenceVisualizationAdapter
}
from "../CivilizationIntelligenceVisualizationAdapter";


describe(
    "MCK-CIV-VIS-001.3 Civilization Intelligence Visualization",
    () => {


        it(
            "should expose intelligence evolution flow",
            () => {


                const adapter =
                    new CivilizationIntelligenceVisualizationAdapter();



                const flow =
                    adapter.visualize();



                expect(
                    flow.flowId
                )
                .toBe(
                    "mysticos-intelligence-flow"
                );


                expect(
                    flow.stages.length
                )
                .toBe(
                    6
                );


                expect(
                    flow.intelligenceStatus
                )
                .toBe(
                    "ACTIVE"
                );


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/CivilizationIntelligenceVisualization.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-CIV-VIS-001.3 COMPLETE"
Write-Host "Civilization Intelligence Visualization Layer Created"
Write-Host "======================================================"