$ErrorActionPreference = "Stop"

Write-Host "MCK-UI-REALIZATION-007.2 App.tsx Reality Root Integration"


$root = "src/ui/reality/root"


$folders = @(
    "$root/components",
    "$root/runtime",
    "$root/contracts",
    "$root/tests"
)


foreach ($folder in $folders) {

    New-Item `
    -ItemType Directory `
    -Path $folder `
    -Force | Out-Null

}



@'
export interface RealityRootContract {

name:string;

active:boolean;

layers:string[];

}

'@ | Set-Content `
"$root/contracts/RealityRootContract.ts"



@'
import React from "react";


import {

RealityReconstructionLive

}
from "../../live-reconstruction/components/RealityReconstructionLive";



export function MysticOSRealityRoot(){


return (

<div
className="mysticos-reality-root"
>


<RealityReconstructionLive />


</div>

);


}

'@ | Set-Content `
"$root/components/MysticOSRealityRoot.tsx"



@'
export class RealityRootRuntime {


activate(){


return {


name:
"MysticOS Reality Root",


active:true,


layers:[

"Presence",

"TempleReality",

"MysticSpace",

"Brain",

"CommandCenter"

]


};


}


}

'@ | Set-Content `
"$root/runtime/RealityRootRuntime.ts"



@'
import {

RealityRootRuntime

}
from "../runtime/RealityRootRuntime";


const runtime =
new RealityRootRuntime();


console.log(

"MCK-UI-REALIZATION-007.2 ROOT",

runtime.activate()

);

'@ | Set-Content `
"$root/tests/RealityRootIntegrationTest.ts"



Write-Host ""
Write-Host "======================================"
Write-Host "MCK-UI-REALIZATION-007.2 CREATED"
Write-Host "APP REALITY ROOT READY"
Write-Host "======================================"
Write-Host ""
Write-Host "NEXT:"
Write-Host "Connect App.tsx"
Write-Host ""
Write-Host "Validate:"
Write-Host "npx tsc --noEmit"