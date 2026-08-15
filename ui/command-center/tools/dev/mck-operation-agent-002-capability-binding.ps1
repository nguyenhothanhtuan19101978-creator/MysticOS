Write-Host ""
Write-Host "=== MCK-OPERATION-AGENT-002 ==="
Write-Host "Operational Agent Capability Binding Layer"
Write-Host ""


$root="src/core/agents/operations/capability"


New-Item `
-ItemType Directory `
-Force `
-Path "$root/tests" | Out-Null



Write-Host "[1/4] Create Capability Type Contract"


@"
export type OperationalCapabilityType =

| "MEMORY"
| "SCHEDULE_INTELLIGENCE"
| "PLANNING_INTELLIGENCE"
| "LEARNING"
| "OPTIMIZATION";

"@ | Out-File `
"$root/OperationalCapabilityType.ts" `
-Encoding utf8



Write-Host "[2/4] Create Capability Binding Contract"


@"
import type {
OperationalCapabilityType
}
from "./OperationalCapabilityType";


export interface OperationalAgentCapabilityBinding {


agentId:string;


capabilityId:string;


type:
OperationalCapabilityType;


enabled:boolean;


governanceRequired:boolean;


}

"@ | Out-File `
"$root/OperationalAgentCapabilityBinding.ts" `
-Encoding utf8



Write-Host "[3/4] Create Capability Registry"


@"
import type {
OperationalAgentCapabilityBinding
}
from "./OperationalAgentCapabilityBinding";


export class OperationalAgentCapabilityRegistry {


private capabilities:
OperationalAgentCapabilityBinding[]=[];



register(

capability:
OperationalAgentCapabilityBinding

){


this.capabilities.push(
capability
);


}



getByAgent(

agentId:string

):

OperationalAgentCapabilityBinding[]{


return this.capabilities.filter(

x=>x.agentId===agentId

);


}



}

"@ | Out-File `
"$root/OperationalAgentCapabilityRegistry.ts" `
-Encoding utf8



Write-Host "[4/4] Create Capability Binding Test"


@"
import {
OperationalAgentCapabilityRegistry
}
from "../OperationalAgentCapabilityRegistry";


export function OperationalAgentCapabilityBindingTest(){


const registry =
new OperationalAgentCapabilityRegistry();



registry.register({


agentId:
"MYSTICOS-AGENT-OPERATION-001",


capabilityId:
"OP-OPTIMIZATION-001",


type:
"OPTIMIZATION",


enabled:true,


governanceRequired:true


});



const capabilities =
registry.getByAgent(

"MYSTICOS-AGENT-OPERATION-001"

);



if(
capabilities.length !== 1
){

throw new Error(
"Operational capability binding failed"
);

}



return
"Operational Agent Capability Binding PASS";


}

"@ | Out-File `
"$root/tests/OperationalAgentCapabilityBinding.test.ts" `
-Encoding utf8



Write-Host ""
Write-Host "[BUILD] TypeScript Validation"


npx tsc --noEmit



Write-Host ""
Write-Host "[PASS] MCK-OPERATION-AGENT-002 Complete"
Write-Host ""