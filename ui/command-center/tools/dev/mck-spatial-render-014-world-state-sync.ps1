$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-014 ==="
Write-Host "Reality World State Synchronization Layer"
Write-Host ""


$dirs=@(

"src/ui/mystic-space/render3d/synchronization",
"src/ui/mystic-space/render3d/contracts",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/8] World Sync Contract"



@'
export interface RealityWorldSyncState {


worldId:string;


active:boolean;


lastUpdate:number;


}


'@ | Set-Content `
"src/ui/mystic-space/render3d/contracts/RealityWorldSyncState.ts"



Write-Host "[2/8] World Sync Runtime"



@'
import type {

RealityWorldSyncState

} from "../contracts/RealityWorldSyncState";



export class RealityWorldSyncRuntime {


private state:RealityWorldSyncState={


worldId:"mysticos-world",


active:true,


lastUpdate:Date.now()


};



getState(){

return this.state;

}



sync(){

this.state.lastUpdate=Date.now();

}



}

'@ | Set-Content `
"src/ui/mystic-space/render3d/synchronization/RealityWorldSyncRuntime.ts"



Write-Host "[3/8] State Adapter"



@'
export interface RealityStateAdapter<T>{


read():T;


}



export class RuntimeWorldStateAdapter<T>

implements RealityStateAdapter<T>{


constructor(

private source:T

){}



read(){

return this.source;

}


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/synchronization/RuntimeWorldStateAdapter.ts"



Write-Host "[4/8] React Binding"



@'
import {

useEffect,

useState

} from "react";



export function useRealityWorldSync<T>(

adapter:{read:()=>T}

){


const [

state,

setState

]=useState(

adapter.read()

);



useEffect(()=>{


const timer=setInterval(()=>{


setState(

adapter.read()

);


},1000);



return ()=>clearInterval(timer);


},[]);



return state;


}

'@ | Set-Content `
"src/ui/mystic-space/render3d/synchronization/useRealityWorldSync.ts"



Write-Host "[5/8] Export"



@'
export {

RealityWorldSyncRuntime

}

from "./synchronization/RealityWorldSyncRuntime";


export {

RuntimeWorldStateAdapter

}

from "./synchronization/RuntimeWorldStateAdapter";


export {

useRealityWorldSync

}

from "./synchronization/useRealityWorldSync";

'@ | Set-Content `
"src/ui/mystic-space/render3d/index.ts"



Write-Host "[6/8] Evidence"



@"
{
 "mck":"MCK-SPATIAL-RENDER-014",
 "name":"Reality World State Synchronization Layer",
 "status":"implemented",
 "layer":"world-state-sync"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-render-014.json"



Write-Host "[7/8] Validation"



npx tsc --noEmit


if($LASTEXITCODE -ne 0){

throw "TypeScript failed"

}



npm run build


if($LASTEXITCODE -ne 0){

throw "Build failed"

}



Write-Host "[8/8] Architecture"



npx tsx tools/architecture/run.ts


if($LASTEXITCODE -ne 0){

throw "Architecture failed"

}



Write-Host ""
Write-Host "MCK-SPATIAL-RENDER-014 COMPLETE"