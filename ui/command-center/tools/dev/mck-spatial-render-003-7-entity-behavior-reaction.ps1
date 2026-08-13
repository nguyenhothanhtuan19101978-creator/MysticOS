# ============================================================
# MCK-SPATIAL-RENDER-003.7
# Entity Behavior -> Spatial Reaction Runtime
# Automation Generator
# ============================================================


$path = "src/core/spatial/entity"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# Behavior State Contract
# ------------------------------------------------------------

@'
export interface MysticOSEntityBehaviorStateContract {


    entityId:string;


    state:string;


    intensity:number;


    active:boolean;


}
'@ | Set-Content `
"$path/MysticOSEntityBehaviorStateContract.ts"



# ------------------------------------------------------------
# Behavior Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSEntityBehaviorStateContract
}
from "./MysticOSEntityBehaviorStateContract";


export class MysticOSEntityBehaviorRuntime {


private states =
new Map<
string,
MysticOSEntityBehaviorStateContract
>();



update(
state:MysticOSEntityBehaviorStateContract
){

this.states.set(
state.entityId,
state
);

}



get(
entityId:string
){

return this.states.get(
entityId
);

}



all(){

return Array.from(
this.states.values()
);

}


}
'@ | Set-Content `
"$path/MysticOSEntityBehaviorRuntime.ts"



# ------------------------------------------------------------
# Spatial Reaction Contract
# ------------------------------------------------------------

@'
export interface MysticOSEntitySpatialReactionContract {


    entityId:string;


    visualEffect:string;


    auraIntensity:number;


    movementModifier:number;


}
'@ | Set-Content `
"$path/MysticOSEntitySpatialReactionContract.ts"



# ------------------------------------------------------------
# Behavior Reaction Adapter
# ------------------------------------------------------------

@'
import type {
MysticOSEntitySpatialReactionContract
}
from "./MysticOSEntitySpatialReactionContract";


export class MysticOSEntityReactionAdapter {



react(
behavior:any
)
:MysticOSEntitySpatialReactionContract {


return {


entityId:
behavior.entityId,


visualEffect:
behavior.state,


auraIntensity:
behavior.intensity,


movementModifier:
behavior.intensity


};


}


}
'@ | Set-Content `
"$path/MysticOSEntityReactionAdapter.ts"



# ------------------------------------------------------------
# Render Reaction Projection
# ------------------------------------------------------------

@'
export class MysticOSEntityReactionProjection {


project(
reaction:any
){

return {


entityId:
reaction.entityId,


visualState:
reaction.visualEffect,


aura:
reaction.auraIntensity,


motion:
reaction.movementModifier


};


}


}
'@ | Set-Content `
"$path/MysticOSEntityReactionProjection.ts"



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
  "MCK-SPATIAL-RENDER-003.7",

  "name":
  "Entity Behavior Spatial Reaction Runtime",

  "status":
  "IMPLEMENTED",

  "layers":[
    "behavior-state",
    "reaction-runtime",
    "visual-projection"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-003-7.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-003.7 COMPLETE"
Write-Host " Entity Behavior Spatial Reaction Runtime"
Write-Host "=============================================="