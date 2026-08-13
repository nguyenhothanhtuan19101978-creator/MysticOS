# ============================================================
# MCK-SPATIAL-RENDER-003.5
# Entity Spatial Zone Intelligence Binding
# Automation Generator
# ============================================================


$path = "src/core/spatial/entity"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# Spatial Zone Contract
# ------------------------------------------------------------

@'
export interface MysticOSSpatialZoneContract {


    id:string;


    name:string;


    purpose:string;


    anchor:{

        x:number;

        y:number;

        z:number;

    };


}
'@ | Set-Content `
"$path/MysticOSSpatialZoneContract.ts"



# ------------------------------------------------------------
# Zone Registry
# ------------------------------------------------------------

@'
import type {
MysticOSSpatialZoneContract
}
from "./MysticOSSpatialZoneContract";


export class MysticOSSpatialZoneRegistry {


private zones =
new Map<string,MysticOSSpatialZoneContract>();



register(
zone:MysticOSSpatialZoneContract
){

this.zones.set(
zone.id,
zone
);

}



get(
id:string
){

return this.zones.get(id);

}



all(){

return Array.from(
this.zones.values()
);

}


}
'@ | Set-Content `
"$path/MysticOSSpatialZoneRegistry.ts"



# ------------------------------------------------------------
# Entity Zone Binding Contract
# ------------------------------------------------------------

@'
export interface MysticOSEntityZoneBindingContract {


    entityId:string;


    zoneId:string;


    priority:number;


    reason:string;


}
'@ | Set-Content `
"$path/MysticOSEntityZoneBindingContract.ts"



# ------------------------------------------------------------
# Intelligence Zone Resolver
# ------------------------------------------------------------

@'
import type {
MysticOSEntityZoneBindingContract
}
from "./MysticOSEntityZoneBindingContract";


export class MysticOSIntelligentZoneResolver {


resolve(
entityId:string,
context:string
)
:MysticOSEntityZoneBindingContract {


return {


entityId,


zoneId:
context === "presence"
?
"presence-zone"
:
"temple-core",


priority:
1,


reason:
"runtime-context"


};


}


}
'@ | Set-Content `
"$path/MysticOSIntelligentZoneResolver.ts"



# ------------------------------------------------------------
# Zone Placement Projection
# ------------------------------------------------------------

@'
export class MysticOSZonePlacementProjection {


project(
zone:any
){

return {


x:
zone.anchor.x,


y:
zone.anchor.y,


z:
zone.anchor.z


};


}


}
'@ | Set-Content `
"$path/MysticOSZonePlacementProjection.ts"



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
  "MCK-SPATIAL-RENDER-003.5",

  "name":
  "Entity Spatial Zone Intelligence Binding",

  "status":
  "IMPLEMENTED",

  "layers":[
    "spatial-zone",
    "entity-zone-binding",
    "intelligent-placement"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-003-5.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-003.5 COMPLETE"
Write-Host " Entity Spatial Zone Intelligence Binding"
Write-Host "=============================================="