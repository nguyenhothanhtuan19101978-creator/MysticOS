# ============================================================
# MCK-SPATIAL-RENDER-005.1
# Reality Layer Render Ordering Engine
# Automation Generator
# ============================================================


$path = "src/core/spatial/reality/rendering"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# Render Order Contract
# ------------------------------------------------------------

@'
export interface MysticOSRealityRenderOrderContract {


    layerId:string;


    layerType:string;


    order:number;


    enabled:boolean;


}
'@ | Set-Content `
"$path/MysticOSRealityRenderOrderContract.ts"



# ------------------------------------------------------------
# Render Ordering Engine
# ------------------------------------------------------------

@'
import type {
MysticOSRealityRenderOrderContract
}
from "./MysticOSRealityRenderOrderContract";


export class MysticOSRealityRenderOrderingEngine {



private orders:
MysticOSRealityRenderOrderContract[] = [];



register(
order:MysticOSRealityRenderOrderContract
){

this.orders.push(
order
);

}



resolve(){

return this.orders
.filter(
item=>item.enabled
)
.sort(
(a,b)=>a.order-b.order
);

}



}
'@ | Set-Content `
"$path/MysticOSRealityRenderOrderingEngine.ts"



# ------------------------------------------------------------
# Reality Render Sequence Adapter
# ------------------------------------------------------------

@'
export class MysticOSRealityRenderSequenceAdapter {



create(
layers:any[]
){

return {


sequence:
layers.map(
layer=>({

layer:
layer.layerId,

order:
layer.order

})
),


state:
"render-sequence-ready"


};


}


}
'@ | Set-Content `
"$path/MysticOSRealityRenderSequenceAdapter.ts"



# ------------------------------------------------------------
# Final Reality Frame Contract
# ------------------------------------------------------------

@'
export interface MysticOSRealityFrameContract {


    frameId:string;


    layers:string[];


    ready:boolean;


}
'@ | Set-Content `
"$path/MysticOSRealityFrameContract.ts"



# ------------------------------------------------------------
# Reality Frame Projection
# ------------------------------------------------------------

@'
export class MysticOSRealityFrameProjection {



project(
sequence:any
){

return {


frameId:
"reality-frame",


layers:
sequence.sequence.map(
item=>item.layer
),


ready:true


};


}


}
'@ | Set-Content `
"$path/MysticOSRealityFrameProjection.ts"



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
  "MCK-SPATIAL-RENDER-005.1",

  "name":
  "Reality Layer Render Ordering Engine",

  "status":
  "IMPLEMENTED",

  "layers":[
    "render-order",
    "sequence-engine",
    "frame-projection"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-005-1.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-005.1 COMPLETE"
Write-Host " Reality Layer Render Ordering Engine"
Write-Host "=============================================="