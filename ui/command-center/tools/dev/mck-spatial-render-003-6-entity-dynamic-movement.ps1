# ============================================================
# MCK-SPATIAL-RENDER-003.6
# Entity Dynamic Movement Runtime
# Automation Generator
# ============================================================


$path = "src/core/spatial/entity"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# Movement Contract
# ------------------------------------------------------------

@'
export interface MysticOSEntityMovementContract {


    entityId:string;


    position:{

        x:number;

        y:number;

        z:number;

    };


    velocity:{

        x:number;

        y:number;

        z:number;

    };


    active:boolean;


}
'@ | Set-Content `
"$path/MysticOSEntityMovementContract.ts"



# ------------------------------------------------------------
# Movement Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSEntityMovementContract
}
from "./MysticOSEntityMovementContract";


export class MysticOSEntityMovementRuntime {


private entities =
new Map<
string,
MysticOSEntityMovementContract
>();



spawn(
entity:MysticOSEntityMovementContract
){

this.entities.set(
entity.entityId,
entity
);

}



move(
entityId:string
){

const entity =
this.entities.get(entityId);


if(!entity){

return;

}


this.entities.set(
entityId,
{

...entity,

position:{

x:
entity.position.x +
entity.velocity.x,

y:
entity.position.y +
entity.velocity.y,

z:
entity.position.z +
entity.velocity.z

}

}

);

}



despawn(
entityId:string
){

this.entities.delete(
entityId
);

}



all(){

return Array.from(
this.entities.values()
);

}


}
'@ | Set-Content `
"$path/MysticOSEntityMovementRuntime.ts"



# ------------------------------------------------------------
# Movement Projection Adapter
# ------------------------------------------------------------

@'
export class MysticOSEntityMovementProjectionAdapter {


project(
movement:any
){

return {


id:
movement.entityId,


position:
movement.position,


type:
"dynamic-spatial-entity"


};


}


}
'@ | Set-Content `
"$path/MysticOSEntityMovementProjectionAdapter.ts"



# ------------------------------------------------------------
# Lifecycle Contract
# ------------------------------------------------------------

@'
export interface MysticOSEntityLifecycleContract {


    entityId:string;


    state:
    "spawned"
    |
    "active"
    |
    "inactive"
    |
    "removed";


}
'@ | Set-Content `
"$path/MysticOSEntityLifecycleContract.ts"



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
  "MCK-SPATIAL-RENDER-003.6",

  "name":
  "Entity Dynamic Movement Runtime",

  "status":
  "IMPLEMENTED",

  "layers":[
    "movement-runtime",
    "entity-lifecycle",
    "dynamic-projection"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-003-6.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-003.6 COMPLETE"
Write-Host " Entity Dynamic Movement Runtime"
Write-Host "=============================================="