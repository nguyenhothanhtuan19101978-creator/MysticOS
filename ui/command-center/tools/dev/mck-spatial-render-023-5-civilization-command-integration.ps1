# ============================================================
# MCK-SPATIAL-RENDER-023.5
# Autonomous Civilization World Command Integration
# ============================================================


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-023.5 ==="
Write-Host "Autonomous Civilization World Command Integration"
Write-Host ""


$root="src/ui/mystic-space/render3d/civilization-autonomous/command"


$paths=@(

"$root/contracts",

"$root/runtime",

"$root/surface",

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

export interface AutonomousCivilizationCommandContract {


civilizationId:string;


activeDirective:string;


commandAuthority:boolean;


runtimeState:string;


worldAction:string;


}



'@ | Out-File `
"$root/contracts/AutonomousCivilizationCommandContract.ts" `
-Encoding utf8





Write-Host "[CREATE] Command Runtime"



@'

import type {

AutonomousCivilizationCommandContract

} from "../contracts/AutonomousCivilizationCommandContract";



export class AutonomousCivilizationCommandRuntime {



bind(

state:any

):AutonomousCivilizationCommandContract {



const directive =

state?.directive ??

"observe-world";



return {


civilizationId:

"mystic-civilization",



activeDirective:

directive,



commandAuthority:

true,



runtimeState:

"connected",



worldAction:

directive === "advance-civilization"

?

"evolve-world"

:

"maintain-world"



};



}



}

'@ | Out-File `
"$root/runtime/AutonomousCivilizationCommandRuntime.ts" `
-Encoding utf8





Write-Host "[CREATE] Command Surface"



@'

import type {

AutonomousCivilizationCommandContract

} from "../contracts/AutonomousCivilizationCommandContract";



interface Props {


command:

AutonomousCivilizationCommandContract;


}



export function AutonomousCivilizationCommandSurface({

command

}:Props){


return (

<section

data-autonomous-civilization-command="true"

data-connected={command.commandAuthority}

data-runtime={command.runtimeState}

data-action={command.worldAction}

>


<h3>

Autonomous Civilization Command

</h3>


<div>

Directive:

{command.activeDirective}

</div>


<div>

Action:

{command.worldAction}

</div>


</section>

);


}

'@ | Out-File `
"$root/surface/AutonomousCivilizationCommandSurface.tsx" `
-Encoding utf8





Write-Host "[CREATE] Command Test"



@'

import {

describe,

expect,

it

} from "vitest";


import {

AutonomousCivilizationCommandRuntime

} from "../../../src/ui/mystic-space/render3d/civilization-autonomous/command/runtime/AutonomousCivilizationCommandRuntime";



describe(

"Autonomous Civilization Command Runtime",

()=>{


it(

"binds world command",

()=>{


const runtime =

new AutonomousCivilizationCommandRuntime();



const result =

runtime.bind({

directive:

"advance-civilization"

});



expect(

result.worldAction

).toBe(

"evolve-world"

);



});


});


'@ | Out-File `
"tests/spatial/reality/AutonomousCivilizationCommand.test.ts" `
-Encoding utf8





Write-Host ""

Write-Host "[1/3] Command Contract Created"

Write-Host "[2/3] Command Runtime Created"

Write-Host "[3/3] Build Validation"



npm run build



if($LASTEXITCODE -eq 0){

Write-Host ""

Write-Host "=== MCK-SPATIAL-RENDER-023.5 COMPLETE ==="

}

else{

Write-Host "BUILD FAILED"

exit 1

}