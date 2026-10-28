$ErrorActionPreference = "Stop"


Write-Host ""
Write-Host "=============================================="
Write-Host "MCK-UI-REALIZATION-008.5"
Write-Host "Mystic Reality Renderer Guardian Integration"
Write-Host "=============================================="



$root="src/ui/mystic-space/render3d/guardian"



$folders=@(

"$root/contracts",
"$root/runtime",
"$root/components",
"$root/tests"

)



foreach($folder in $folders){

New-Item `
-ItemType Directory `
-Path $folder `
-Force | Out-Null

}



@'
export type RealityGuardianStatus =

"ACTIVE"
|
"LOST"
|
"RECOVERING"
|
"RESTORED"
|
"FAILED";


export interface RealityGuardianState {

status:RealityGuardianStatus;

timestamp:string;

}

'@ | Set-Content `
"$root/contracts/RealityGuardianState.ts"



@'
export class MysticRealityRendererGuardian {


private status =
"ACTIVE";



markLost(){

this.status =
"LOST";

}



recover(){

this.status =
"RECOVERING";


setTimeout(()=>{

this.status =
"RESTORED";

},500);


}



getState(){


return {


status:this.status,


timestamp:
new Date().toISOString()


};


}



}

'@ | Set-Content `
"$root/runtime/MysticRealityRendererGuardian.ts"



@'
import {
ReactNode,
useEffect
}
from "react";


import {
MysticRealityRendererGuardian
}
from "../runtime/MysticRealityRendererGuardian";



interface Props {

children:ReactNode;

}



const guardian =
new MysticRealityRendererGuardian();



export function MysticRealityGuardian({

children

}:Props){



useEffect(()=>{


const handler=()=>{


guardian.markLost();


console.warn(

"Mystic Reality Guardian detected WebGL loss"

);



guardian.recover();


};



window.addEventListener(

"webglcontextlost",

handler

);



return()=>{


window.removeEventListener(

"webglcontextlost",

handler

);


};



},[]);



return <>

{children}

</>;

}

'@ | Set-Content `
"$root/components/MysticRealityGuardian.tsx"



@'
import {

MysticRealityRendererGuardian

}

from "../runtime/MysticRealityRendererGuardian";


const guardian =
new MysticRealityRendererGuardian();


guardian.markLost();


console.log(

"MCK-UI-REALIZATION-008.5",

guardian.getState()

);

guardian.recover();


console.log(

guardian.getState()

);

'@ | Set-Content `
"$root/tests/MysticRealityGuardianTest.ts"



Write-Host ""

Write-Host "=============================================="
Write-Host "MCK-UI-REALIZATION-008.5 CREATED"
Write-Host "RENDERER GUARDIAN READY"
Write-Host "=============================================="

Write-Host ""

Write-Host "Validate:"
Write-Host "npx tsc --noEmit"
