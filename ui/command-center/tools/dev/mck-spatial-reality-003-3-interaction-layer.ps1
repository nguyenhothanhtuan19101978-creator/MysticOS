$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-003.3 ===" -ForegroundColor Cyan
Write-Host "Reality Entity Interaction Layer"
Write-Host ""

$root="src/core/spatial/reality/interaction"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null


@"
export interface RealityEntityInteractionContract {

    entityId:string;

    canObserve:boolean;

    canInteract:boolean;

    interactionModes:string[];

}
"@ | Out-File `
"$root/RealityEntityInteractionContract.ts" `
-Encoding utf8



@"
export interface RealityEntityInteractionState {

    entityId:string;

    active:boolean;

    lastInteraction?:string;

}
"@ | Out-File `
"$root/RealityEntityInteractionState.ts" `
-Encoding utf8



@"
export interface RealityEntityInteractionEvent {

    entityId:string;

    type:
        | "observe"
        | "activate"
        | "navigate"
        | "communicate";

    timestamp:number;

}
"@ | Out-File `
"$root/RealityEntityInteractionEvent.ts" `
-Encoding utf8



@"
import type {
    RealityEntityInteractionContract
}
from "./RealityEntityInteractionContract";


import type {
    RealityEntityInteractionState
}
from "./RealityEntityInteractionState";


export class RealityEntityInteractionRuntime {


    private state:
        RealityEntityInteractionState[] = [];


    register(
        entity:
        RealityEntityInteractionContract
    ){

        this.state.push({

            entityId:
                entity.entityId,

            active:true

        });

    }


    interact(
        entityId:string,
        action:string
    ){

        const entity =
            this.state.find(
                item =>
                item.entityId === entityId
            );


        if(!entity){
            return false;
        }


        entity.lastInteraction =
            action;


        return true;

    }


    getState(){

        return this.state;

    }

}
"@ | Out-File `
"$root/RealityEntityInteractionRuntime.ts" `
-Encoding utf8



@"
import {
    describe,
    expect,
    test
}
from "vitest";


import {
    RealityEntityInteractionRuntime
}
from "../RealityEntityInteractionRuntime";


describe(
"MCK-SPATIAL-REALITY-003.3",
()=>{


test(
"entity interaction runtime",
()=>{


const runtime =
    new RealityEntityInteractionRuntime();



runtime.register({

    entityId:"realm-core",

    canObserve:true,

    canInteract:true,

    interactionModes:[
        "observe",
        "activate"
    ]

});


expect(
    runtime.interact(
        "realm-core",
        "activate"
    )
)
.toBe(true);



expect(
    runtime.getState()[0]
    .lastInteraction
)
.toBe("activate");


});


});
"@ | Out-File `
"$root/tests/RealityEntityInteractionRuntime.test.ts" `
-Encoding utf8



Write-Host ""
Write-Host "[BUILD] TypeScript validation"

npx tsc --noEmit


Write-Host ""
Write-Host "[TEST] Reality Interaction Runtime"

npx vitest run `
"$root/tests/RealityEntityInteractionRuntime.test.ts"


Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-003.3 COMPLETE ===" -ForegroundColor Green