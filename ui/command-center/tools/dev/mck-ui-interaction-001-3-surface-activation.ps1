$root = "src/core/ui/interaction"

New-Item `
"$root/surface" `
-ItemType Directory `
-Force | Out-Null


New-Item `
"$root/surface/tests" `
-ItemType Directory `
-Force | Out-Null



@'
export type MysticOSSurfaceId =
    | "FOUNDER"
    | "RUNTIME"
    | "INTELLIGENCE"
    | "GOVERNANCE"
    | "EVOLUTION"
    | "STRATEGIC_PLANNING";


export interface MysticOSSurfaceActivationContract {

    activate(
        surface:MysticOSSurfaceId
    ):void;


    deactivate(
        surface:MysticOSSurfaceId
    ):void;


    isActive(
        surface:MysticOSSurfaceId
    ):boolean;

}
'@ |
Set-Content `
"$root/surface/MysticOSSurfaceActivationContract.ts"



@'
import type {
    MysticOSSurfaceActivationContract,
    MysticOSSurfaceId
}
from "./MysticOSSurfaceActivationContract";


export class MysticOSSurfaceActivationRegistry
implements MysticOSSurfaceActivationContract {


    private surfaces =
        new Set<MysticOSSurfaceId>();



    activate(
        surface:MysticOSSurfaceId
    ){

        this.surfaces.add(surface);

    }



    deactivate(
        surface:MysticOSSurfaceId
    ){

        this.surfaces.delete(surface);

    }



    isActive(
        surface:MysticOSSurfaceId
    ){

        return this.surfaces.has(surface);

    }



    snapshot(){

        return [
            ...this.surfaces
        ];

    }


}
'@ |
Set-Content `
"$root/surface/MysticOSSurfaceActivationRegistry.ts"



@'
import {
describe,
expect,
it
}
from "vitest";


import {
MysticOSSurfaceActivationRegistry
}
from "../MysticOSSurfaceActivationRegistry";


describe(
"MCK-UI-INTERACTION-001.3 Surface Activation",
()=>{


it(
"activates surface from interaction",
()=>{


const registry =
new MysticOSSurfaceActivationRegistry();


registry.activate(
"RUNTIME"
);


expect(
registry.isActive("RUNTIME")
)
.toBe(true);


});



it(
"deactivates surface",
()=>{


const registry =
new MysticOSSurfaceActivationRegistry();


registry.activate(
"INTELLIGENCE"
);


registry.deactivate(
"INTELLIGENCE"
);


expect(
registry.isActive("INTELLIGENCE")
)
.toBe(false);


});


});
'@ |
Set-Content `
"$root/surface/tests/MysticOSSurfaceActivationRegistry.test.ts"


Write-Host "MCK-UI-INTERACTION-001.3 generated"