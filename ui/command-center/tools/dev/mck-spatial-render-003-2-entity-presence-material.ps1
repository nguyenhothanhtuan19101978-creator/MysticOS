# ============================================================
# MCK-SPATIAL-RENDER-003.2
# Entity Material & Presence Aura Binding
# Automation Generator
# ============================================================


$path = "src/core/spatial/renderer/entity"

New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# Material Runtime Contract
# ------------------------------------------------------------

@'
export interface MysticOSEntityMaterialRuntimeContract {


    entityId:string;


    materialType:string;


    emission:number;


    opacity:number;


    active:boolean;


}
'@ | Set-Content `
"$path/MysticOSEntityMaterialRuntimeContract.ts"



# ------------------------------------------------------------
# Material Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSEntityMaterialRuntimeContract
}
from "./MysticOSEntityMaterialRuntimeContract";


export class MysticOSEntityMaterialRuntime {


private materials =
new Map<
string,
MysticOSEntityMaterialRuntimeContract
>();



bind(
material:MysticOSEntityMaterialRuntimeContract
){

this.materials.set(
material.entityId,
material
);

}



update(
entityId:string,
state:Partial<MysticOSEntityMaterialRuntimeContract>
){

const current =
this.materials.get(entityId);


if(!current){

return;

}


this.materials.set(
entityId,
{

...current,

...state

}

);

}



get(
entityId:string
){

return this.materials.get(entityId);

}


}
'@ | Set-Content `
"$path/MysticOSEntityMaterialRuntime.ts"



# ------------------------------------------------------------
# Presence Aura Contract
# ------------------------------------------------------------

@'
export interface MysticOSEntityPresenceAuraContract {


    entityId:string;


    intensity:number;


    active:boolean;


    state:string;


}
'@ | Set-Content `
"$path/MysticOSEntityPresenceAuraContract.ts"



# ------------------------------------------------------------
# Presence Aura Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSEntityPresenceAuraContract
}
from "./MysticOSEntityPresenceAuraContract";


export class MysticOSEntityPresenceAuraRuntime {


private aura =
new Map<
string,
MysticOSEntityPresenceAuraContract
>();



register(
state:MysticOSEntityPresenceAuraContract
){

this.aura.set(
state.entityId,
state
);

}



update(
entityId:string,
intensity:number
){

const current =
this.aura.get(entityId);


if(!current){

return;

}


this.aura.set(
entityId,
{

...current,

intensity

}

);

}



get(
entityId:string
){

return this.aura.get(entityId);

}


}
'@ | Set-Content `
"$path/MysticOSEntityPresenceAuraRuntime.ts"



# ------------------------------------------------------------
# Material + Aura Projection Adapter
# ------------------------------------------------------------

@'
import type {
MysticOSEntityPresenceAuraContract
}
from "./MysticOSEntityPresenceAuraContract";


export class MysticOSEntityPresenceMaterialAdapter {


project(
aura:MysticOSEntityPresenceAuraContract
){


return {


entityId:aura.entityId,


emission:aura.intensity,


visualState:
aura.active
?
"alive"
:
"idle"


};


}


}
'@ | Set-Content `
"$path/MysticOSEntityPresenceMaterialAdapter.ts"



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
  "MCK-SPATIAL-RENDER-003.2",

  "name":
  "Entity Material Presence Aura Binding",

  "status":
  "IMPLEMENTED",

  "layers":[
    "material-runtime",
    "presence-aura",
    "visual-projection"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-003-2.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-003.2 COMPLETE"
Write-Host " Entity Material & Presence Aura Binding"
Write-Host "=============================================="