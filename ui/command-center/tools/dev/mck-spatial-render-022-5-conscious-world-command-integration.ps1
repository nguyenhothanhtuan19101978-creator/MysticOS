# ============================================================
# MCK-SPATIAL-RENDER-022.5
# Reality Conscious World Command Integration
# ============================================================


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-022.5 ==="
Write-Host "Reality Conscious World Command Integration"
Write-Host ""


$root="src/ui/mystic-space/render3d"



$paths=@(

"$root/contracts",

"$root/runtime",

"$root/command",

"tests/spatial/reality"

)



foreach($path in $paths){

    if(!(Test-Path $path)){

        New-Item `
        -ItemType Directory `
        -Force `
        -Path $path | Out-Null

    }

}



Write-Host "[CREATE] Command Contract"



@'

export interface RealityConsciousCommandContract {


    commandId:string;


    commandType:string;


    target:string;


    intensity:number;


    approved:boolean;


}

'@ | Out-File `
"$root/contracts/RealityConsciousCommandContract.ts" `
-Encoding utf8





Write-Host "[CREATE] Command Runtime"



@'

import type {

RealityConsciousCommandContract

} from "../contracts/RealityConsciousCommandContract";



export class RealityConsciousCommandRuntime {


    create(

        command:any

    ):RealityConsciousCommandContract {



        return {


            commandId:

                "reality-command-" +

                Date.now(),



            commandType:

                command.type ??

                "adapt-world",



            target:

                command.target ??

                "living-reality",



            intensity:

                command.intensity ?? 0,



            approved:true


        };


    }


}

'@ | Out-File `
"$root/runtime/RealityConsciousCommandRuntime.ts" `
-Encoding utf8





Write-Host "[CREATE] Command Surface"



@'

import type {

RealityConsciousCommandContract

} from "../contracts/RealityConsciousCommandContract";



interface Props {


command:

RealityConsciousCommandContract;


}



export function RealityConsciousCommandSurface({

command

}:Props){


return (

<group

data-conscious-command="true"


data-command-id={

command.commandId

}


data-command-type={

command.commandType

}


data-target={

command.target

}


data-command-intensity={

command.intensity

}


>


<mesh>


<sphereGeometry

args={[

0.3 +

command.intensity,

32,

32

]}


/>


<meshStandardMaterial

wireframe

/>


</mesh>



</group>

);


}

'@ | Out-File `
"$root/command/RealityConsciousCommandSurface.tsx" `
-Encoding utf8





Write-Host "[CREATE] Integration Test"



@'

import {

describe,

expect,

it

} from "vitest";


import {

RealityConsciousCommandRuntime

} from "../../../src/ui/mystic-space/render3d/runtime/RealityConsciousCommandRuntime";



describe(

"Reality Conscious World Command",

()=>{


it(

"creates world command",

()=>{


const runtime =

new RealityConsciousCommandRuntime();



const result =

runtime.create({

type:"energy-shift",

target:"temple",

intensity:0.8

});



expect(

result.approved

).toBe(true);



});


});


'@ | Out-File `
"tests/spatial/reality/RealityConsciousWorldCommand.test.ts" `
-Encoding utf8





Write-Host ""
Write-Host "[1/3] Command Contract Created"

Write-Host "[2/3] Command Runtime Created"

Write-Host "[3/3] Build Validation"



npm run build



if($LASTEXITCODE -eq 0){

Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-022.5 COMPLETE ==="

}

else{

Write-Host ""
Write-Host "BUILD FAILED"

exit 1

}