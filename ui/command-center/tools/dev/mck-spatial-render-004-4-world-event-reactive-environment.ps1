# ============================================================
# MCK-SPATIAL-RENDER-004.4
# Civilization World Event Reactive Environment
# Automation Generator
# ============================================================


$path = "src/core/spatial/world/events"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# World Event Contract
# ------------------------------------------------------------

@'
export interface MysticOSWorldEventContract {


    id:string;


    type:string;


    source:string;


    payload:any;


    timestamp:number;


}
'@ | Set-Content `
"$path/MysticOSWorldEventContract.ts"



# ------------------------------------------------------------
# World Event Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSWorldEventContract
}
from "./MysticOSWorldEventContract";


export class MysticOSWorldEventRuntime {


private events =
new Map<
string,
MysticOSWorldEventContract
>();



emit(
event:MysticOSWorldEventContract
){

this.events.set(
event.id,
event
);

}



get(
id:string
){

return this.events.get(id);

}



all(){

return Array.from(
this.events.values()
);

}


}
'@ | Set-Content `
"$path/MysticOSWorldEventRuntime.ts"



# ------------------------------------------------------------
# Event Reaction Contract
# ------------------------------------------------------------

@'
export interface MysticOSWorldReactionContract {


    eventId:string;


    worldId:string;


    lightingChange:number;


    atmosphereChange:number;


    zoneMutation:string;


}
'@ | Set-Content `
"$path/MysticOSWorldReactionContract.ts"



# ------------------------------------------------------------
# Event Reaction Adapter
# ------------------------------------------------------------

@'
import type {
MysticOSWorldReactionContract
}
from "./MysticOSWorldReactionContract";


export class MysticOSWorldEventReactionAdapter {



react(
event:any
)
:MysticOSWorldReactionContract {


return {


eventId:
event.id,


worldId:
event.payload.worldId,


lightingChange:
event.type === "presence-change"
?
0.2
:
0,


atmosphereChange:
event.type === "environment-change"
?
0.3
:
0,


zoneMutation:
event.type


};


}


}
'@ | Set-Content `
"$path/MysticOSWorldEventReactionAdapter.ts"



# ------------------------------------------------------------
# Environment Mutation Projection
# ------------------------------------------------------------

@'
export class MysticOSWorldEnvironmentMutationProjection {


project(
reaction:any
){

return {


worldId:
reaction.worldId,


lighting:
reaction.lightingChange,


atmosphere:
reaction.atmosphereChange,


mutation:
reaction.zoneMutation


};


}


}
'@ | Set-Content `
"$path/MysticOSWorldEnvironmentMutationProjection.ts"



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
  "MCK-SPATIAL-RENDER-004.4",

  "name":
  "Civilization World Event Reactive Environment",

  "status":
  "IMPLEMENTED",

  "layers":[
    "world-event",
    "reaction-runtime",
    "environment-mutation"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-004-4.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-004.4 COMPLETE"
Write-Host " Civilization World Event Reactive Environment"
Write-Host "=============================================="