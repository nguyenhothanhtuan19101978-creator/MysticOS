# ============================================================
# MCK-SPATIAL-RENDER-003.4
# Entity Spatial Placement Runtime
# Automation Generator
# ============================================================


$path = "src/core/spatial/entity"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# Spatial Position Contract
# ------------------------------------------------------------

@'
export interface MysticOSSpatialPositionContract {


    x:number;


    y:number;


    z:number;


}
'@ | Set-Content `
"$path/MysticOSSpatialPositionContract.ts"



# ------------------------------------------------------------
# Placement Contract
# ------------------------------------------------------------

@'
import type {
MysticOSSpatialPositionContract
}
from "./MysticOSSpatialPositionContract";


export interface MysticOSEntitySpatialPlacementContract {


    entityId:string;


    zoneId:string;


    position:MysticOSSpatialPositionContract;


    anchorType:string;


    active:boolean;


}
'@ | Set-Content `
"$path/MysticOSEntitySpatialPlacementContract.ts"



# ------------------------------------------------------------
# Placement Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSEntitySpatialPlacementContract
}
from "./MysticOSEntitySpatialPlacementContract";


export class MysticOSEntitySpatialPlacementRuntime {


private placements =
new Map<
string,
MysticOSEntitySpatialPlacementContract
>();



place(
placement:MysticOSEntitySpatialPlacementContract
){

this.placements.set(
placement.entityId,
placement
);

}



move(
entityId:string,
position:{
x:number;
y:number;
z:number;
}
){

const current =
this.placements.get(entityId);


if(!current){

return;

}


this.placements.set(
entityId,
{

...current,

position

}

);

}



get(
entityId:string
){

return this.placements.get(entityId);

}



all(){

return Array.from(
this.placements.values()
);

}


}
'@ | Set-Content `
"$path/MysticOSEntitySpatialPlacementRuntime.ts"



# ------------------------------------------------------------
# Zone Anchor Resolver
# ------------------------------------------------------------

@'
export class MysticOSZoneAnchorResolver {


resolve(
zoneId:string
){

const zones:any = {


"temple-core":{

x:0,

y:1,

z:0

},


"presence-zone":{

x:3,

y:0,

z:2

}


};


return zones[zoneId]
??
{

x:0,

y:0,

z:0

};


}


}
'@ | Set-Content `
"$path/MysticOSZoneAnchorResolver.ts"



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
  "MCK-SPATIAL-RENDER-003.4",

  "name":
  "Entity Spatial Placement Runtime",

  "status":
  "IMPLEMENTED",

  "layers":[
    "position-contract",
    "placement-runtime",
    "zone-anchor-resolution"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-003-4.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-003.4 COMPLETE"
Write-Host " Entity Spatial Placement Runtime"
Write-Host "=============================================="