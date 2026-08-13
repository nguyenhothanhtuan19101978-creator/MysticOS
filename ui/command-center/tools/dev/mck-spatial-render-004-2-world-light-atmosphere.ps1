# ============================================================
# MCK-SPATIAL-RENDER-004.2
# Civilization World Lighting & Atmosphere Runtime
# Automation Generator
# ============================================================


$path = "src/core/spatial/world/environment"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# World Lighting Contract
# ------------------------------------------------------------

@'
export interface MysticOSWorldLightingContract {


    worldId:string;


    intensity:number;


    ambientLevel:number;


    dynamic:boolean;


}
'@ | Set-Content `
"$path/MysticOSWorldLightingContract.ts"



# ------------------------------------------------------------
# Lighting Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSWorldLightingContract
}
from "./MysticOSWorldLightingContract";


export class MysticOSWorldLightingRuntime {


private lights =
new Map<
string,
MysticOSWorldLightingContract
>();



update(
state:MysticOSWorldLightingContract
){

this.lights.set(
state.worldId,
state
);

}



get(
worldId:string
){

return this.lights.get(worldId);

}



all(){

return Array.from(
this.lights.values()
);

}


}
'@ | Set-Content `
"$path/MysticOSWorldLightingRuntime.ts"



# ------------------------------------------------------------
# Atmosphere Contract
# ------------------------------------------------------------

@'
export interface MysticOSWorldAtmosphereContract {


    worldId:string;


    state:string;


    density:number;


    adaptive:boolean;


}
'@ | Set-Content `
"$path/MysticOSWorldAtmosphereContract.ts"



# ------------------------------------------------------------
# Atmosphere Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSWorldAtmosphereContract
}
from "./MysticOSWorldAtmosphereContract";


export class MysticOSWorldAtmosphereRuntime {


private atmosphere =
new Map<
string,
MysticOSWorldAtmosphereContract
>();



update(
state:MysticOSWorldAtmosphereContract
){

this.atmosphere.set(
state.worldId,
state
);

}



get(
worldId:string
){

return this.atmosphere.get(worldId);

}



}
'@ | Set-Content `
"$path/MysticOSWorldAtmosphereRuntime.ts"



# ------------------------------------------------------------
# Environment Projection Adapter
# ------------------------------------------------------------

@'
export class MysticOSWorldEnvironmentProjectionAdapter {


project(
lighting:any,
atmosphere:any
){

return {


lighting:{


intensity:
lighting.intensity,


ambient:
lighting.ambientLevel


},


atmosphere:{


state:
atmosphere.state,


density:
atmosphere.density


}


};


}


}
'@ | Set-Content `
"$path/MysticOSWorldEnvironmentProjectionAdapter.ts"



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
  "MCK-SPATIAL-RENDER-004.2",

  "name":
  "Civilization World Lighting Atmosphere Runtime",

  "status":
  "IMPLEMENTED",

  "layers":[
    "world-lighting",
    "world-atmosphere",
    "environment-projection"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-004-2.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-004.2 COMPLETE"
Write-Host " Civilization World Lighting & Atmosphere Runtime"
Write-Host "=============================================="