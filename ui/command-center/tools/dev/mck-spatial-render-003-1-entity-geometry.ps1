# ============================================================
# MCK-SPATIAL-RENDER-003.1
# Entity Geometry Representation Layer
# Automation Generator
# ============================================================

$geometryPath = "src/core/spatial/renderer/entity"

New-Item `
-ItemType Directory `
-Force `
-Path $geometryPath | Out-Null


# ------------------------------------------------------------
# Geometry Contract
# ------------------------------------------------------------

@'
export interface MysticOSEntityGeometryContract {


    id:string;


    entityId:string;


    shape:string;


    transform:{

        x:number;

        y:number;

        z:number;

    };


    visible:boolean;


}
'@ | Set-Content `
"$geometryPath/MysticOSEntityGeometryContract.ts"



# ------------------------------------------------------------
# Entity Geometry Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSEntityGeometryContract
}
from "./MysticOSEntityGeometryContract";


export class MysticOSEntityGeometryRuntime {


private geometries =
new Map<
string,
MysticOSEntityGeometryContract
>();



register(
geometry:MysticOSEntityGeometryContract
){

this.geometries.set(
geometry.entityId,
geometry
);

}



get(
entityId:string
){

return this.geometries.get(
entityId
);

}



all(){

return Array.from(
this.geometries.values()
);

}


}
'@ | Set-Content `
"$geometryPath/MysticOSEntityGeometryRuntime.ts"



# ------------------------------------------------------------
# Default Entity Geometry Factory
# ------------------------------------------------------------

@'
import type {
MysticOSEntityGeometryContract
}
from "./MysticOSEntityGeometryContract";


export class MysticOSEntityGeometryFactory {


create(
entityId:string
)
:MysticOSEntityGeometryContract {


return {


id:
`geometry-${entityId}`,


entityId,


shape:
"spatial-core",


transform:{

x:0,

y:0,

z:0

},


visible:true


};


}


}
'@ | Set-Content `
"$geometryPath/MysticOSEntityGeometryFactory.ts"



# ------------------------------------------------------------
# Material Contract
# ------------------------------------------------------------

@'
export interface MysticOSEntityMaterialContract {


id:string;


entityId:string;


surface:string;


emission:number;


}
'@ | Set-Content `
"$geometryPath/MysticOSEntityMaterialContract.ts"



# ------------------------------------------------------------
# Entity Visual Object Adapter
# ------------------------------------------------------------

@'
import type {
MysticOSEntityGeometryContract
}
from "./MysticOSEntityGeometryContract";


export class MysticOSEntityVisualObjectAdapter {


create(
geometry:MysticOSEntityGeometryContract
){


return {


id:
geometry.id,


type:
"entity-visual-object",


geometry


};


}


}
'@ | Set-Content `
"$geometryPath/MysticOSEntityVisualObjectAdapter.ts"



# ------------------------------------------------------------
# Evidence
# ------------------------------------------------------------

$evidencePath =
"tools/dev/mck-evidence"


New-Item `
-ItemType Directory `
-Force `
-Path $evidencePath | Out-Null



@"
{
  "milestone":
  "MCK-SPATIAL-RENDER-003.1",

  "name":
  "Entity Geometry Representation Layer",

  "status":
  "IMPLEMENTED",

  "layers":[
    "geometry-contract",
    "geometry-runtime",
    "material-boundary",
    "visual-object-adapter"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidencePath/mck-spatial-render-003-1.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-003.1 COMPLETE"
Write-Host " Entity Geometry Representation Layer"
Write-Host "=============================================="