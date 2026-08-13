$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-003.5 ===" -ForegroundColor Cyan
Write-Host "Reality Living World Runtime"
Write-Host ""


$root="src/core/spatial/reality/living"


New-Item -ItemType Directory -Force `
"$root/tests" | Out-Null



@"
export interface RealityLivingWorldContract {

    worldId:string;

    entities:string[];

    active:boolean;

}
"@ | Out-File `
"$root/RealityLivingWorldContract.ts" `
-Encoding utf8



@"
export interface RealityLivingEntityState {

    entityId:string;

    presence:
        | "present"
        | "inactive";

    activity:string;

}
"@ | Out-File `
"$root/RealityLivingEntityState.ts" `
-Encoding utf8



@"
export interface RealityWorldTick {

    timestamp:number;

    cycle:number;

}
"@ | Out-File `
"$root/RealityWorldTick.ts" `
-Encoding utf8



@"
import type {
    RealityLivingWorldContract
}
from "./RealityLivingWorldContract";


import type {
    RealityLivingEntityState
}
from "./RealityLivingEntityState";


export class RealityLivingWorldRuntime {


    private entities:
        RealityLivingEntityState[] = [];


    initialize(
        world:
        RealityLivingWorldContract
    ){

        this.entities =
            world.entities.map(
                entityId => ({

                    entityId,

                    presence:"present",

                    activity:"idle"

                })
            );

    }



    tick(){

        return {

            timestamp:
                Date.now(),

            entities:
                this.entities.length

        };

    }



    setActivity(
        entityId:string,
        activity:string
    ){

        const entity =
            this.entities.find(
                item =>
                item.entityId === entityId
            );


        if(!entity){
            return false;
        }


        entity.activity =
            activity;


        return true;

    }



    snapshot(){

        return this.entities;

    }

}
"@ | Out-File `
"$root/RealityLivingWorldRuntime.ts" `
-Encoding utf8



@"
import {
 describe,
 expect,
 test
}
from "vitest";


import {
 RealityLivingWorldRuntime
}
from "../RealityLivingWorldRuntime";



describe(
"MCK-SPATIAL-REALITY-003.5",
()=>{


test(
"living world runtime",
()=>{


const runtime =
new RealityLivingWorldRuntime();



runtime.initialize({

worldId:"mystic-world",

entities:[
"entity-001"
],

active:true

});



expect(
runtime.snapshot()[0].presence
)
.toBe("present");



expect(
runtime.setActivity(
"entity-001",
"observe"
)
)
.toBe(true);



expect(
runtime.snapshot()[0].activity
)
.toBe("observe");


});


});
"@ | Out-File `
"$root/tests/RealityLivingWorldRuntime.test.ts" `
-Encoding utf8



Write-Host ""
Write-Host "[TS] Validation"

npx tsc --noEmit



Write-Host ""
Write-Host "[TEST] Runtime"

npx vitest run `
"$root/tests/RealityLivingWorldRuntime.test.ts"



Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-003.5 COMPLETE ===" -ForegroundColor Green
