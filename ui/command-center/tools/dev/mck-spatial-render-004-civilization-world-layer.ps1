# ============================================================
# MCK-SPATIAL-RENDER-004
# Civilization Spatial World Layer
# Automation Generator
# ============================================================


$path = "src/core/spatial/world"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# Spatial World Contract
# ------------------------------------------------------------

@'
export interface MysticOSSpatialWorldContract {


    id:string;


    name:string;


    zones:string[];


    entities:string[];


    active:boolean;


}
'@ | Set-Content `
"$path/MysticOSSpatialWorldContract.ts"



# ------------------------------------------------------------
# World Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSSpatialWorldContract
}
from "./MysticOSSpatialWorldContract";


export class MysticOSSpatialWorldRuntime {


private worlds =
new Map<
string,
MysticOSSpatialWorldContract
>();



create(
world:MysticOSSpatialWorldContract
){

this.worlds.set(
world.id,
world
);

}



get(
id:string
){

return this.worlds.get(id);

}



all(){

return Array.from(
this.worlds.values()
);

}


}
'@ | Set-Content `
"$path/MysticOSSpatialWorldRuntime.ts"



# ------------------------------------------------------------
# Civilization Zone Contract
# ------------------------------------------------------------

@'
export interface MysticOSCivilizationZoneContract {


    id:string;


    purpose:string;


    entityCapacity:number;


    spatialRole:string;


}
'@ | Set-Content `
"$path/MysticOSCivilizationZoneContract.ts"



# ------------------------------------------------------------
# Zone Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSCivilizationZoneContract
}
from "./MysticOSCivilizationZoneContract";


export class MysticOSCivilizationZoneRuntime {


private zones =
new Map<
string,
MysticOSCivilizationZoneContract
>();



register(
zone:MysticOSCivilizationZoneContract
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
"$path/MysticOSCivilizationZoneRuntime.ts"



# ------------------------------------------------------------
# World Entity Projection
# ------------------------------------------------------------

@'
export class MysticOSWorldEntityProjection {


project(
world:any
){

return {


worldId:
world.id,


zones:
world.zones,


entities:
world.entities,


state:
"spatialized"


};


}


}
'@ | Set-Content `
"$path/MysticOSWorldEntityProjection.ts"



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
  "MCK-SPATIAL-RENDER-004",

  "name":
  "Civilization Spatial World Layer",

  "status":
  "IMPLEMENTED",

  "layers":[
    "spatial-world",
    "civilization-zone",
    "world-projection"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-004.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-004 COMPLETE"
Write-Host " Civilization Spatial World Layer"
Write-Host "=============================================="