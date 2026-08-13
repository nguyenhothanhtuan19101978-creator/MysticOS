# ============================================================
# MCK-SPATIAL-RENDER-004.1
# Civilization World Scene Graph Integration
# Automation Generator
# ============================================================


$path = "src/core/spatial/world/scene"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# Scene Graph Node Contract
# ------------------------------------------------------------

@'
export interface MysticOSWorldSceneNodeContract {


    id:string;


    type:string;


    children:string[];


    visible:boolean;


}
'@ | Set-Content `
"$path/MysticOSWorldSceneNodeContract.ts"



# ------------------------------------------------------------
# World Scene Graph Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSWorldSceneNodeContract
}
from "./MysticOSWorldSceneNodeContract";


export class MysticOSWorldSceneGraphRuntime {


private nodes =
new Map<
string,
MysticOSWorldSceneNodeContract
>();



register(
node:MysticOSWorldSceneNodeContract
){

this.nodes.set(
node.id,
node
);

}



attach(
parentId:string,
childId:string
){

const parent =
this.nodes.get(parentId);


if(!parent){

return;

}


parent.children.push(
childId
);


}



get(
id:string
){

return this.nodes.get(id);

}



all(){

return Array.from(
this.nodes.values()
);

}


}
'@ | Set-Content `
"$path/MysticOSWorldSceneGraphRuntime.ts"



# ------------------------------------------------------------
# Civilization World Scene Adapter
# ------------------------------------------------------------

@'
export class MysticOSCivilizationWorldSceneAdapter {


create(
world:any
){

return {


id:
`world-${world.id}`,


type:
"civilization-world",


children:
[],


visible:true


};


}


}
'@ | Set-Content `
"$path/MysticOSCivilizationWorldSceneAdapter.ts"



# ------------------------------------------------------------
# Render Frame World Projection
# ------------------------------------------------------------

@'
export class MysticOSWorldRenderFrameProjection {


project(
scene:any
){

return {


sceneId:
scene.id,


objects:
scene.children,


state:
"render-ready"


};


}


}
'@ | Set-Content `
"$path/MysticOSWorldRenderFrameProjection.ts"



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
  "MCK-SPATIAL-RENDER-004.1",

  "name":
  "Civilization World Scene Graph Integration",

  "status":
  "IMPLEMENTED",

  "layers":[
    "scene-graph",
    "world-adapter",
    "render-frame-projection"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-004-1.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-004.1 COMPLETE"
Write-Host " Civilization World Scene Graph Integration"
Write-Host "=============================================="