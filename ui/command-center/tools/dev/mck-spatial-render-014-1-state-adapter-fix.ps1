$ErrorActionPreference="Stop"


Write-Host ""
Write-Host "=== MCK-SPATIAL-RENDER-014.1 ==="
Write-Host "Runtime World State Adapter Stabilization"
Write-Host ""


$file =
"src/ui/mystic-space/render3d/synchronization/RuntimeWorldStateAdapter.ts"



@'
export interface RealityStateAdapter<T>{


read():T;


}



export class RuntimeWorldStateAdapter<T>

implements RealityStateAdapter<T>{


private source:T;



constructor(

source:T

){


this.source = source;


}



read(){

return this.source;


}


}

'@ | Set-Content $file



Write-Host "[1/3] Parameter Property Removed"



npx tsc --noEmit


if($LASTEXITCODE -ne 0){

throw "TypeScript failed"

}



Write-Host "[2/3] Build"



npm run build


if($LASTEXITCODE -ne 0){

throw "Build failed"

}



Write-Host "[3/3] Architecture"



npx tsx tools/architecture/run.ts


if($LASTEXITCODE -ne 0){

throw "Architecture failed"

}



Write-Host ""
Write-Host "MCK-SPATIAL-RENDER-014.1 COMPLETE"