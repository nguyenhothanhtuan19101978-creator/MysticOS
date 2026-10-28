$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-008 ==="
Write-Host "Reality Civilization Integration Layer"
Write-Host ""


$dirs=@(

"src/core/spatial/reality/civilization",
"src/core/spatial/reality/civilization/runtime",
"src/core/spatial/reality/civilization/governance",
"src/core/spatial/reality/civilization/projection",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/6] Membership Contract"



@'
export interface RealityCivilizationMembershipContract {


entityId:string;


civilizationId:string;


role:
| "observer"
| "participant"
| "guardian"
| "architect";


contribution:{

knowledge:number;

stability:number;

evolution:number;

};


timestamp:number;


}
'@ | Set-Content `
"src/core/spatial/reality/civilization/RealityCivilizationMembershipContract.ts"



@'
export interface RealityCivilizationMembershipState {


entityId:string;


civilizationId:string;


role:string;


active:boolean;


timestamp:number;


}
'@ | Set-Content `
"src/core/spatial/reality/civilization/RealityCivilizationMembershipState.ts"



@'
import type {
RealityCivilizationMembershipContract
}
from "./RealityCivilizationMembershipContract";


export class RealityCivilizationMembershipAdapter {


static materialize(
contract:RealityCivilizationMembershipContract
){


return {

entityId:
contract.entityId,


civilizationId:
contract.civilizationId,


role:
contract.role,


active:true,


timestamp:
contract.timestamp


};


}

}
'@ | Set-Content `
"src/core/spatial/reality/civilization/RealityCivilizationMembershipAdapter.ts"



Write-Host "[2/6] Runtime Registry"



@'
import type {
RealityCivilizationMembershipState
}
from "../RealityCivilizationMembershipState";


export class RealityCivilizationRuntimeRegistry {


private members =
new Map<string,RealityCivilizationMembershipState>();


register(
state:RealityCivilizationMembershipState
){

this.members.set(
state.entityId,
state
);

}


get(
entityId:string
){

return this.members.get(entityId);

}


all(){

return [
...this.members.values()
];

}


}
'@ | Set-Content `
"src/core/spatial/reality/civilization/runtime/RealityCivilizationRuntimeRegistry.ts"



@'
export class RealityCivilizationQueryEngine {


static byCivilization(
members:any[],
civilizationId:string
){

return members.filter(
m=>m.civilizationId===civilizationId
);

}

}
'@ | Set-Content `
"src/core/spatial/reality/civilization/runtime/RealityCivilizationQueryEngine.ts"



Write-Host "[3/6] Governance Boundary"



@'
export interface RealityGovernanceDecision {


entityId:string;


decision:
| "allowed"
| "review"
| "blocked";


reason:string;


timestamp:number;


}
'@ | Set-Content `
"src/core/spatial/reality/civilization/governance/RealityGovernanceDecision.ts"



@'
export class RealityCivilizationGovernanceAdapter {


static evaluate(
member:any
){


return {


entityId:
member.entityId,


decision:
member.active
?"allowed"
:"blocked",


reason:
member.active
?"valid membership"
:"inactive membership",


timestamp:
Date.now()


};


}

}
'@ | Set-Content `
"src/core/spatial/reality/civilization/governance/RealityCivilizationGovernanceAdapter.ts"



Write-Host "[4/6] World Projection"



@'
export interface RealityWorldStateProjection {


entityId:string;


civilizationId:string;


role:string;


active:boolean;


timestamp:number;


}
'@ | Set-Content `
"src/core/spatial/reality/civilization/projection/RealityWorldStateProjection.ts"



@'
export class RealityWorldStateProjectionAdapter {


static project(
member:any
){


return {

entityId:
member.entityId,


civilizationId:
member.civilizationId,


role:
member.role,


active:
member.active,


timestamp:
Date.now()


};


}

}
'@ | Set-Content `
"src/core/spatial/reality/civilization/projection/RealityWorldStateProjectionAdapter.ts"



Write-Host "[5/6] Evidence"



@"
{
 "mck":"MCK-SPATIAL-REALITY-008",
 "name":"Reality Civilization Integration Layer",
 "status":"implemented"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-reality-008.json"



Write-Host "[6/6] Validation"



npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts


Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-008 COMPLETE"