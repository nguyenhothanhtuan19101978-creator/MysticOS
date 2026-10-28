# ============================================================
# MCK-SPATIAL-RENDER-004.9
# Civilization World Reality Presence Surface
# Automation Generator
# ============================================================


$path = "src/core/spatial/world/presence"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# World Presence Contract
# ------------------------------------------------------------

@'
export interface MysticOSWorldPresenceContract {


    worldId:string;


    presenceState:string;


    intensity:number;


    visible:boolean;


}
'@ | Set-Content `
"$path/MysticOSWorldPresenceContract.ts"



# ------------------------------------------------------------
# Presence Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSWorldPresenceContract
}
from "./MysticOSWorldPresenceContract";


export class MysticOSWorldPresenceRuntime {


private presence =
new Map<
string,
MysticOSWorldPresenceContract
>();



update(
state:MysticOSWorldPresenceContract
){

this.presence.set(
state.worldId,
state
);

}



get(
worldId:string
){

return this.presence.get(worldId);

}



all(){

return Array.from(
this.presence.values()
);

}


}
'@ | Set-Content `
"$path/MysticOSWorldPresenceRuntime.ts"



# ------------------------------------------------------------
# Reality Presence Projection
# ------------------------------------------------------------

@'
export class MysticOSWorldRealityPresenceProjection {


project(
world:any
){

return {


worldId:
world.worldId,


state:
world.presenceState,


energy:
world.intensity,


visible:
world.visible


};


}


}
'@ | Set-Content `
"$path/MysticOSWorldRealityPresenceProjection.ts"



# ------------------------------------------------------------
# Temple / UI Presence Adapter
# ------------------------------------------------------------

@'
export class MysticOSWorldPresenceSurfaceAdapter {


project(
presence:any
){

return {


surface:
"mystic-temple",


presence:
presence.state,


intensity:
presence.energy,


active:
presence.visible


};


}


}
'@ | Set-Content `
"$path/MysticOSWorldPresenceSurfaceAdapter.ts"



# ------------------------------------------------------------
# Living World Presence Binding
# ------------------------------------------------------------

@'
export class MysticOSLivingWorldPresenceBinding {


bind(
presence:any
){

return {


type:
"living-world-presence",


worldId:
presence.worldId,


connected:
true


};


}


}
'@ | Set-Content `
"$path/MysticOSLivingWorldPresenceBinding.ts"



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
  "MCK-SPATIAL-RENDER-004.9",

  "name":
  "Civilization World Reality Presence Surface",

  "status":
  "IMPLEMENTED",

  "layers":[
    "world-presence",
    "reality-projection",
    "ui-surface-binding"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-004-9.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-004.9 COMPLETE"
Write-Host " Civilization World Reality Presence Surface"
Write-Host "=============================================="