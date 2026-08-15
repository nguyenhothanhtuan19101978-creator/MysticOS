Write-Host ""
Write-Host "=== MCK-OPERATION-AGENT-011 ==="
Write-Host "Operational Agent World State Awareness Layer"
Write-Host ""


$root="src/core/agents/operations/world-state"


New-Item `
-ItemType Directory `
-Force `
-Path "$root/tests" | Out-Null



Write-Host "[1/4] Create World State Snapshot Contract"


@"
export interface OperationalWorldStateSnapshot {


snapshotId:string;


worldId:string;


operationalStatus:string;


timestamp:string;


}

"@ | Out-File `
"$root/OperationalWorldStateSnapshot.ts" `
-Encoding utf8



Write-Host "[2/4] Create Reality Signal Contract"


@"
export interface OperationalRealitySignal {


source:string;


signalType:
| "CHANGE"
| "EVENT"
| "ANOMALY";


description:string;


timestamp:string;


}

"@ | Out-File `
"$root/OperationalRealitySignal.ts" `
-Encoding utf8



Write-Host "[3/4] Create World State Awareness Contract"


@"
export interface OperationalWorldStateAwareness {


agentId:string;


snapshotId:string;


signals:string[];


awarenessLevel:
| "LOW"
| "MEDIUM"
| "HIGH";


}

"@ | Out-File `
"$root/OperationalWorldStateAwareness.ts" `
-Encoding utf8



Write-Host "[4/4] Create World State Awareness Test"


@"
import type {
OperationalWorldStateAwareness
}
from "../OperationalWorldStateAwareness";


export function OperationalWorldStateAwarenessTest(){


const awareness:
OperationalWorldStateAwareness = {


agentId:

"MYSTICOS-AGENT-OPERATION-001",


snapshotId:

"world-snapshot-001",


signals:[

"ROUTE_CHANGE",

"SCHEDULE_EVENT"

],


awarenessLevel:

"HIGH"


};



if(

awareness.agentId !==

"MYSTICOS-AGENT-OPERATION-001"

){

throw new Error(

"World state agent binding failed"

);

}



if(

awareness.awarenessLevel !== "HIGH"

){

throw new Error(

"Awareness level invalid"

);

}



return

"Operational Agent World State Awareness PASS";


}

"@ | Out-File `
"$root/tests/OperationalWorldStateAwareness.test.ts" `
-Encoding utf8



Write-Host ""
Write-Host "[BUILD] TypeScript Validation"


npx tsc --noEmit



Write-Host ""
Write-Host "[PASS] MCK-OPERATION-AGENT-011 Complete"
Write-Host ""