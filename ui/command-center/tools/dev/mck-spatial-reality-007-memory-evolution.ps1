$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-007 ==="
Write-Host "Reality Memory & Evolution Layer"
Write-Host ""


$dirs=@(

"src/core/spatial/reality/memory",
"src/core/spatial/reality/memory/runtime",
"src/core/spatial/reality/evolution",
"src/core/spatial/reality/evolution/intelligence",
"src/ui/mystic-space/intelligence/reality/evolution",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/6] Experience Memory Contract"



@'
export interface RealityExperienceMemoryContract {


entityId:string;


realmId:string;


experience:
| "observed"
| "interacted"
| "changed"
| "evolved";


metadata:{

intensity:number;

significance:number;

};


timestamp:number;


}
'@ | Set-Content `
"src/core/spatial/reality/memory/RealityExperienceMemoryContract.ts"



@'
export interface RealityExperienceMemoryState {


memoryId:string;


entityId:string;


realmId:string;


experience:string;


timestamp:number;


}
'@ | Set-Content `
"src/core/spatial/reality/memory/RealityExperienceMemoryState.ts"



@'
import type {
RealityExperienceMemoryContract
}
from "./RealityExperienceMemoryContract";


import type {
RealityExperienceMemoryState
}
from "./RealityExperienceMemoryState";


export class RealityExperienceMemoryAdapter {


static materialize(
contract:RealityExperienceMemoryContract
):RealityExperienceMemoryState{


return {


memoryId:
`${contract.entityId}-${contract.timestamp}`,


entityId:
contract.entityId,


realmId:
contract.realmId,


experience:
contract.experience,


timestamp:
contract.timestamp


};


}

}
'@ | Set-Content `
"src/core/spatial/reality/memory/RealityExperienceMemoryAdapter.ts"



Write-Host "[2/6] Memory Runtime Store"



@'
import type {
RealityExperienceMemoryState
}
from "../RealityExperienceMemoryState";


export class RealityMemoryRuntimeStore {


private memories =
new Map<string, RealityExperienceMemoryState[]>();


store(
memory:RealityExperienceMemoryState
){


const current =
this.memories.get(memory.entityId)
?? [];


current.push(memory);


this.memories.set(
memory.entityId,
current
);


}



history(
entityId:string
){

return this.memories.get(entityId) ?? [];

}


}
'@ | Set-Content `
"src/core/spatial/reality/memory/runtime/RealityMemoryRuntimeStore.ts"



@'
import type {
RealityExperienceMemoryState
}
from "../RealityExperienceMemoryState";


export class RealityMemoryQueryEngine {


static latest(
memories:RealityExperienceMemoryState[]
){

return memories
.sort(
(a,b)=>b.timestamp-a.timestamp
)[0];

}

}
'@ | Set-Content `
"src/core/spatial/reality/memory/runtime/RealityMemoryQueryEngine.ts"



Write-Host "[3/6] Evolution Pattern Detector"



@'
export interface RealityEvolutionPattern {


entityId:string;


trend:
| "stable"
| "adapting"
| "transforming";


experienceCount:number;


intensityGrowth:number;


}
'@ | Set-Content `
"src/core/spatial/reality/evolution/RealityEvolutionPattern.ts"



@'
export class RealityEvolutionPatternDetector {


detect(memories:any[]){


return {


entityId:
memories[0]?.entityId ?? "",


trend:
memories.length > 5
?"transforming"
:
memories.length > 2
?"adapting"
:
"stable",


experienceCount:
memories.length,


intensityGrowth:
memories.length * 0.1


};


}

}
'@ | Set-Content `
"src/core/spatial/reality/evolution/RealityEvolutionPatternDetector.ts"



Write-Host "[4/6] Evolution Intelligence"



@'
export interface RealityEvolutionIntelligenceState {


entityId:string;


maturity:
| "stable"
| "emerging"
| "advanced";


confidence:number;


experienceCount:number;


timestamp:number;


}
'@ | Set-Content `
"src/core/spatial/reality/evolution/intelligence/RealityEvolutionIntelligenceState.ts"



@'
import type {
RealityEvolutionPattern
}
from "../RealityEvolutionPattern";


export class RealityEvolutionIntelligenceAdapter {


static adapt(
pattern:RealityEvolutionPattern
){


return {


entityId:
pattern.entityId,


maturity:
pattern.trend==="transforming"
?"advanced"
:
pattern.trend==="adapting"
?"emerging"
:
"stable",


confidence:
Math.min(
pattern.experienceCount/10,
1
),


experienceCount:
pattern.experienceCount,


timestamp:
Date.now()


};


}

}
'@ | Set-Content `
"src/core/spatial/reality/evolution/intelligence/RealityEvolutionIntelligenceAdapter.ts"



Write-Host "[5/6] UI Surface Contract"



@'
export interface RealityEvolutionSurfaceState {


entityId:string;


maturity:string;


confidence:number;


experienceCount:number;


visible:boolean;


}
'@ | Set-Content `
"src/ui/mystic-space/intelligence/reality/evolution/RealityEvolutionSurfaceState.ts"



Write-Host "[6/6] Evidence"



@"
{
 "mck":"MCK-SPATIAL-REALITY-007",
 "name":"Reality Memory & Evolution Layer",
 "status":"implemented"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-reality-007.json"



Write-Host ""
Write-Host "=== VALIDATION ==="


npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts


Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-007 COMPLETE"