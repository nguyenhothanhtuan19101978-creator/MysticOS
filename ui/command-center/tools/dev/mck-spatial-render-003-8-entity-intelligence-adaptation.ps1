# ============================================================
# MCK-SPATIAL-RENDER-003.8
# Entity Intelligence Driven Visual Adaptation
# Automation Generator
# ============================================================


$path = "src/core/spatial/entity"


New-Item `
-ItemType Directory `
-Force `
-Path $path | Out-Null



# ------------------------------------------------------------
# Intelligence State Contract
# ------------------------------------------------------------

@'
export interface MysticOSEntityIntelligenceStateContract {


    entityId:string;


    awareness:number;


    mode:string;


    adaptive:boolean;


}
'@ | Set-Content `
"$path/MysticOSEntityIntelligenceStateContract.ts"



# ------------------------------------------------------------
# Intelligence Runtime
# ------------------------------------------------------------

@'
import type {
MysticOSEntityIntelligenceStateContract
}
from "./MysticOSEntityIntelligenceStateContract";


export class MysticOSEntityIntelligenceRuntime {


private states =
new Map<
string,
MysticOSEntityIntelligenceStateContract
>();



update(
state:MysticOSEntityIntelligenceStateContract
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
"$path/MysticOSEntityIntelligenceRuntime.ts"



# ------------------------------------------------------------
# Adaptation Rule Contract
# ------------------------------------------------------------

@'
export interface MysticOSEntityAdaptationRuleContract {


    entityId:string;


    geometryScale:number;


    auraMultiplier:number;


    lightResponse:number;


}
'@ | Set-Content `
"$path/MysticOSEntityAdaptationRuleContract.ts"



# ------------------------------------------------------------
# Intelligence Adaptation Adapter
# ------------------------------------------------------------

@'
import type {
MysticOSEntityAdaptationRuleContract
}
from "./MysticOSEntityAdaptationRuleContract";


export class MysticOSEntityIntelligenceAdaptationAdapter {



adapt(
state:any
)
:MysticOSEntityAdaptationRuleContract {


return {


entityId:
state.entityId,


geometryScale:
1 + state.awareness,


auraMultiplier:
state.awareness,


lightResponse:
state.awareness


};


}


}
'@ | Set-Content `
"$path/MysticOSEntityIntelligenceAdaptationAdapter.ts"



# ------------------------------------------------------------
# Visual Adaptation Projection
# ------------------------------------------------------------

@'
export class MysticOSEntityVisualAdaptationProjection {


project(
rule:any
){

return {


entityId:
rule.entityId,


scale:
rule.geometryScale,


aura:
rule.auraMultiplier,


light:
rule.lightResponse


};


}


}
'@ | Set-Content `
"$path/MysticOSEntityVisualAdaptationProjection.ts"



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
  "MCK-SPATIAL-RENDER-003.8",

  "name":
  "Entity Intelligence Driven Visual Adaptation",

  "status":
  "IMPLEMENTED",

  "layers":[
    "intelligence-state",
    "adaptation-rule",
    "visual-projection"
  ],

  "architecture":
  "constitution-first"
}
"@ | Set-Content `
"$evidence/mck-spatial-render-003-8.json"



Write-Host ""
Write-Host "=============================================="
Write-Host " MCK-SPATIAL-RENDER-003.8 COMPLETE"
Write-Host " Entity Intelligence Visual Adaptation"
Write-Host "=============================================="