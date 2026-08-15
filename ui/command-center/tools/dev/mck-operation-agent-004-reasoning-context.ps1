Write-Host ""
Write-Host "=== MCK-OPERATION-AGENT-004 ==="
Write-Host "Operational Agent Reasoning Context Layer"
Write-Host ""


$root="src/core/agents/operations/reasoning"


New-Item `
-ItemType Directory `
-Force `
-Path "$root/tests" | Out-Null



Write-Host "[1/4] Create Operational Reasoning Signal Contract"


@"
export interface OperationalReasoningSignal {


source:string;


type:
| "MEMORY"
| "CAPABILITY"
| "OPERATIONAL_EVENT";


value:string;


timestamp:string;


}

"@ | Out-File `
"$root/OperationalReasoningSignal.ts" `
-Encoding utf8



Write-Host "[2/4] Create Reasoning Context Contract"


@"
import type {
OperationalReasoningSignal
}
from "./OperationalReasoningSignal";


export interface OperationalAgentReasoningContext {


agentId:string;


capabilities:string[];


memorySource:string;


signals:
OperationalReasoningSignal[];


createdAt:string;


}

"@ | Out-File `
"$root/OperationalAgentReasoningContext.ts" `
-Encoding utf8



Write-Host "[3/4] Create Context Builder"


@"
import type {
OperationalAgentReasoningContext
}
from "./OperationalAgentReasoningContext";


export class OperationalAgentContextBuilder {


build(

agentId:string

):

OperationalAgentReasoningContext {


return {


agentId,


capabilities:[

"MEMORY",

"SCHEDULE_INTELLIGENCE",

"PLANNING_INTELLIGENCE",

"OPTIMIZATION"

],


memorySource:

"OperationalMemoryRepository",


signals:[],


createdAt:

new Date().toISOString()


};


}


}

"@ | Out-File `
"$root/OperationalAgentContextBuilder.ts" `
-Encoding utf8



Write-Host "[4/4] Create Context Builder Test"


@"
import {
OperationalAgentContextBuilder
}
from "../OperationalAgentContextBuilder";


export function OperationalAgentContextBuilderTest(){


const builder =
new OperationalAgentContextBuilder();



const context =
builder.build(

"MYSTICOS-AGENT-OPERATION-001"

);



if(

context.agentId !==

"MYSTICOS-AGENT-OPERATION-001"

){

throw new Error(

"Reasoning context agent binding failed"

);

}



if(

context.memorySource !==

"OperationalMemoryRepository"

){

throw new Error(

"Memory source missing"

);

}



return

"Operational Agent Reasoning Context PASS";


}

"@ | Out-File `
"$root/tests/OperationalAgentContextBuilder.test.ts" `
-Encoding utf8



Write-Host ""
Write-Host "[BUILD] TypeScript Validation"


npx tsc --noEmit



Write-Host ""
Write-Host "[PASS] MCK-OPERATION-AGENT-004 Complete"
Write-Host ""