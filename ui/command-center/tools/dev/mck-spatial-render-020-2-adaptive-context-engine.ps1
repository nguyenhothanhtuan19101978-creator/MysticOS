$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-020.2 ==="
Write-Host "Living Environment Adaptive Context Engine"
Write-Host ""


$path="src/core/spatial/reality/living/context"
$test="tests/spatial/reality"


foreach($folder in @(
    $path,
    $test
)){

    if(!(Test-Path $folder)){

        New-Item `
        -ItemType Directory `
        -Force `
        $folder | Out-Null

    }

}



@'
export interface RealityAdaptiveContextState {


    realityId:string;


    memorySnapshots:number;


    awarenessTrend:
        | "STABLE"
        | "INCREASING"
        | "CHANGING";


    adaptiveLevel:number;


}
'@ | Out-File `
"$path/RealityAdaptiveContextState.ts" `
-Encoding utf8




@'
export interface RealityContextSignal {


    signal:
        | "STABLE"
        | "TRANSITION"
        | "EVOLUTION";


    confidence:number;


    timestamp:number;


}
'@ | Out-File `
"$path/RealityContextSignal.ts" `
-Encoding utf8




@'
import type {
RealityContextSignal
}
from "./RealityContextSignal";



export class RealityEvolutionDetector {



    detect(
        snapshotCount:number
    ):
    RealityContextSignal {



        if(snapshotCount <= 1){

            return {

                signal:"STABLE",

                confidence:0.5,

                timestamp:Date.now()

            };

        }



        return {

            signal:"EVOLUTION",

            confidence:0.8,

            timestamp:Date.now()

        };


    }


}
'@ | Out-File `
"$path/RealityEvolutionDetector.ts" `
-Encoding utf8





@'
import {
RealityEvolutionDetector
}
from "./RealityEvolutionDetector";


import type {
RealityAdaptiveContextState
}
from "./RealityAdaptiveContextState";



export class RealityAdaptiveContextEngine {



    private detector =
        new RealityEvolutionDetector();



    analyze(
        realityId:string,
        snapshots:number
    ):
    RealityAdaptiveContextState {



        const signal =
            this.detector.detect(
                snapshots
            );



        return {


            realityId,


            memorySnapshots:
                snapshots,


            awarenessTrend:
                signal.signal === "EVOLUTION"
                ?
                "INCREASING"
                :
                "STABLE",


            adaptiveLevel:
                signal.confidence



        };


    }


}
'@ | Out-File `
"$path/RealityAdaptiveContextEngine.ts" `
-Encoding utf8





@'
import {
RealityAdaptiveContextEngine
}
from "../../src/core/spatial/reality/living/context/RealityAdaptiveContextEngine";



const engine =
new RealityAdaptiveContextEngine();



const context =
engine.analyze(
    "mysticos-world",
    3
);



if(
context.adaptiveLevel <= 0
){

    throw new Error(
        "Adaptive context failed"
    );

}



console.log(
"MCK-SPATIAL-RENDER-020.2 PASS"
);

'@ | Out-File `
"tests/spatial/reality/RealityAdaptiveContextEngine.test.ts" `
-Encoding utf8





Write-Host ""
Write-Host "[1/3] Adaptive Context Contract Created"
Write-Host "[2/3] Evolution Detector Created"
Write-Host "[3/3] Build Validation"



npm run build



if($LASTEXITCODE -ne 0){

    Write-Host "BUILD FAILED"

    exit 1

}



Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-020.2 COMPLETE ==="