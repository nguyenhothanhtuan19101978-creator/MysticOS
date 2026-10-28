# ============================================================
# MCK-SPATIAL-RENDER-005.2
# Reality Layer Composition Runtime
# Automation Generator
# ============================================================


$path = "src/core/spatial/reality/composition"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# Reality Instance Contract
# ------------------------------------------------------------

@'
export interface MysticOSRealityInstanceContract {


    id:string;


    layers:string[];


    state:string;


    active:boolean;


}
'@ | Set-Content `
"$path/MysticOSRealityInstanceContract.ts"



# ------------------------------------------------------------
# Composition Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSRealityInstanceContract
}
from "./MysticOSRealityInstanceContract";


export class MysticOSRealityCompositionRuntime {



private realities =
new Map<
string,
MysticOSRealityInstanceContract
>();



compose(
instance:MysticOSRealityInstanceContract
){

this.realities.set(
instance.id,
instance
);

}



get(
id:string
){

return this.realities.get(id);

}



all(){

return Array.from(
this.realities.values()
);

}


}
'@ | Set-Content `
"$path/MysticOSRealityCompositionRuntime.ts"



# ------------------------------------------------------------
# Layer Composition Adapter
# ------------------------------------------------------------

@'
export class MysticOSRealityLayerCompositionAdapter {



compose(
layers:any[]
){

return {


id:
"mysticos-reality-instance",


layers:
layers.map(
layer=>layer.id
),


state:
"composed",


active:true


};


}


}
'@ | Set-Content `
"$path/MysticOSRealityLayerCompositionAdapter.ts"



# ------------------------------------------------------------
# Reality Instance Projection
# ------------------------------------------------------------

@'
export class MysticOSRealityInstanceProjection {



project(
instance:any
){

return {


realityId:
instance.id,


layerCount:
instance.layers.length,


state:
instance.state,


ready:
instance.active


};


}


}
'@ | Set-Content `
"$path/MysticOSRealityInstanceProjection.ts"



# ------------------------------------------------------------
# Composition Validation
# ------------------------------------------------------------

@'
export class MysticOSRealityCompositionValidator {



validate(
instance:any
){

return {


valid:
instance.layers.length > 0,


reason:
instance.layers.length > 0
?
"layers-present"
:
"empty-reality"


};


}


}
'@ | Set-Content `
"$path/MysticOSRealityCompositionValidator.ts"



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
  "MCK-SPATIAL-RENDER-005.2",

  "name":
  "Reality Layer Composition Runtime",

  "status":
  "IMPLEMENTED",

  "layers":[
    "composition-runtime",
    "layer-adapter",
    "instance-validation"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-005-2.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-005.2 COMPLETE"
Write-Host " Reality Layer Composition Runtime"
Write-Host "=============================================="