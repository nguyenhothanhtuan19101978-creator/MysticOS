$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "================================="
Write-Host "MCK-UI-REALIZATION-009.1"
Write-Host "MysticOS Reality Minimal Render Activation"
Write-Host "================================="



$root="src/ui/mystic-space/reality-safe"



New-Item `
-ItemType Directory `
-Path $root `
-Force | Out-Null



@'
export const RealitySafeMode = {


enabled:true,


mode:

"MINIMAL_REALITY"


};

'@ | Set-Content `
"$root/RealitySafeMode.ts"



@'
import {

mesh,

sphereGeometry,

meshStandardMaterial

}

from "@react-three/fiber";



export function MysticRealityMinimalScene(){


return (

<>


<ambientLight intensity={0.6}/>


<directionalLight

position={[3,3,3]}

/>


<mesh>


<sphereGeometry

args={[1,32,32]}

/>


<meshStandardMaterial

color="#7dd3fc"

/>


</mesh>


</>


);


}

'@ | Set-Content `
"$root/MysticRealityMinimalScene.tsx"



@'
import {

ReactNode

}

from "react";


import {

RealitySafeMode

}

from "./RealitySafeMode";



interface Props{

children:ReactNode;

}



export function RealityMountGuard({

children

}:Props){



if(

RealitySafeMode.enabled

){


return null;


}


return <>{children}</>;


}

'@ | Set-Content `
"$root/RealityMountGuard.tsx"



@'
export {

RealitySafeMode

}

from "./RealitySafeMode";


export {

MysticRealityMinimalScene

}

from "./MysticRealityMinimalScene";


export {

RealityMountGuard

}

from "./RealityMountGuard";

'@ | Set-Content `
"$root/index.ts"



Write-Host ""
Write-Host "MCK-UI-REALIZATION-009.1 CREATED"
Write-Host ""
Write-Host "Run:"
Write-Host "npx tsc --noEmit"