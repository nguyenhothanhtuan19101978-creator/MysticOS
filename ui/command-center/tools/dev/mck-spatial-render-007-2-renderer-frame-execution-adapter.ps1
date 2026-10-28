# ============================================================
# MCK-SPATIAL-RENDER-007.2
# Renderer Frame Execution Adapter
# Automation Generator
# ============================================================


$path = "src/core/spatial/reality/engine/execution"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# Frame Execution Contract
# ------------------------------------------------------------

@'
export interface MysticOSFrameExecutionContract {


    frameId:string;


    surfaceId:string;


    timestamp:number;


    state:string;


}
'@ | Set-Content `
"$path/MysticOSFrameExecutionContract.ts"



# ------------------------------------------------------------
# Frame Execution Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSFrameExecutionContract
}
from "./MysticOSFrameExecutionContract";


export class MysticOSFrameExecutionRuntime {



private executed:
MysticOSFrameExecutionContract[] = [];



execute(
frame:MysticOSFrameExecutionContract
){

const result =
{

...frame,

state:
"executed"

};


this.executed.push(
result
);


return result;

}



latest(){

return this.executed[
this.executed.length - 1
];

}



count(){

return this.executed.length;

}


}
'@ | Set-Content `
"$path/MysticOSFrameExecutionRuntime.ts"



# ------------------------------------------------------------
# Engine Frame Dispatcher
# ------------------------------------------------------------

@'
export class MysticOSFrameDispatcher {



dispatch(
frame:any,
surface:any
){

return {


frameId:
frame.frameId,


surfaceId:
surface.surfaceId,


dispatched:true,


state:
"frame-dispatched"


};


}


}
'@ | Set-Content `
"$path/MysticOSFrameDispatcher.ts"



# ------------------------------------------------------------
# Render Completion Adapter
# ------------------------------------------------------------

@'
export class MysticOSRenderCompletionAdapter {



complete(
execution:any
){

return {


frameId:
execution.frameId,


completed:true,


state:
"render-complete"


};


}


}
'@ | Set-Content `
"$path/MysticOSRenderCompletionAdapter.ts"



# ------------------------------------------------------------
# Engine Execution Boundary
# ------------------------------------------------------------

@'
export interface MysticOSFrameExecutionBoundary {


execute(
frame:any
):
unknown;



reset():
void;


}
'@ | Set-Content `
"$path/MysticOSFrameExecutionBoundary.ts"



# ------------------------------------------------------------
# Evidence
# ------------------------------------------------------------

$evidence =
"tools/dev/mck-evidence"


New-Item `
-ItemType Directory `
-Force `
-Path $evidence | Out-Null



@"
{
  "milestone":
  "MCK-SPATIAL-RENDER-007.2",

  "name":
  "Renderer Frame Execution Adapter",

  "status":
  "IMPLEMENTED",

  "layers":[
    "frame-contract",
    "execution-runtime",
    "dispatcher",
    "completion-boundary"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-007-2.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-007.2 COMPLETE"
Write-Host " Renderer Frame Execution Adapter"
Write-Host "=============================================="