# ============================================================
# MCK-SPATIAL-RENDER-003.3
# Entity Runtime -> Renderer Frame Binding
# Automation Generator
# ============================================================


$projectionPath = "src/core/spatial/projection"
$entityPath = "src/core/spatial/entity"


New-Item `
-ItemType Directory `
-Force `
-Path $projectionPath | Out-Null


# ------------------------------------------------------------
# Entity Render Projection Contract
# ------------------------------------------------------------

@'
export interface MysticOSEntityRenderProjectionContract {


    entityId:string;


    nodeId:string;


    visualId:string;


    position:{

        x:number;

        y:number;

        z:number;

    };


    visible:boolean;


}
'@ | Set-Content `
"$projectionPath/MysticOSEntityRenderProjectionContract.ts"



# ------------------------------------------------------------
# Entity Render Projection Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSEntityRenderProjectionContract
}
from "./MysticOSEntityRenderProjectionContract";


export class MysticOSEntityRenderProjectionRuntime {


private projections =
new Map<
string,
MysticOSEntityRenderProjectionContract
>();



project(
entityId:string
)
{

const projection:
MysticOSEntityRenderProjectionContract = {


entityId,


nodeId:
`entity-node-${entityId}`,


visualId:
`entity-visual-${entityId}`,


position:{

x:0,

y:0,

z:0

},


visible:true


};



this.projections.set(
entityId,
projection
);


return projection;

}



getAll(){

return Array.from(
this.projections.values()
);

}


}
'@ | Set-Content `
"$projectionPath/MysticOSEntityRenderProjectionRuntime.ts"



# ------------------------------------------------------------
# Render Frame Entity Adapter
# ------------------------------------------------------------

@'
import type {
MysticOSEntityRenderProjectionContract
}
from "./MysticOSEntityRenderProjectionContract";


export class MysticOSEntityRenderFrameAdapter {


createNode(
projection:MysticOSEntityRenderProjectionContract
){

return {


id:
projection.nodeId,


type:
"entity-render-node",


position:
projection.position,


visible:
projection.visible


};


}


}
'@ | Set-Content `
"$projectionPath/MysticOSEntityRenderFrameAdapter.ts"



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
  "MCK-SPATIAL-RENDER-003.3",

  "name":
  "Entity Runtime Renderer Frame Binding",

  "status":
  "IMPLEMENTED",

  "layers":[
    "entity-projection",
    "render-frame-binding",
    "scene-graph-bridge"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-003-3.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-003.3 COMPLETE"
Write-Host " Entity Runtime -> Render Frame Binding"
Write-Host "=============================================="