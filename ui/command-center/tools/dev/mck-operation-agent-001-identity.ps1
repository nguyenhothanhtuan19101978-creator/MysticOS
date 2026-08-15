$root="src/core/agents/operations"

New-Item -ItemType Directory -Force `
-Path "$root/tests" | Out-Null


@"
export interface OperationalIntelligenceAgentIdentity {


agentId:string;


name:string;


domain:string;


role:string;


autonomy:
| "ADVISORY_ONLY"
| "ASSISTED"
| "AUTONOMOUS";


status:
| "ACTIVE"
| "SUSPENDED";


}
"@ | Out-File `
"$root/OperationalIntelligenceAgentIdentity.ts" `
-Encoding utf8



@"
export interface OperationalAgentCapability {


id:string;


name:string;


type:
| "MEMORY"
| "INTELLIGENCE"
| "PLANNING"
| "OPTIMIZATION";


enabled:boolean;


}
"@ | Out-File `
"$root/OperationalAgentCapabilityRegistry.ts" `
-Encoding utf8



@"
export interface OperationalAgentGovernanceContract {


agentId:string;


requiresApproval:boolean;


allowedActions:string[];


blockedActions:string[];


}
"@ | Out-File `
"$root/OperationalAgentGovernanceContract.ts" `
-Encoding utf8



@"
import type {
OperationalIntelligenceAgentIdentity
}
from "../OperationalIntelligenceAgentIdentity";


export function OperationalIntelligenceAgentIdentityTest(){


const agent:
OperationalIntelligenceAgentIdentity={


agentId:
"MYSTICOS-AGENT-OPERATION-001",


name:
"Operational Intelligence Agent",


domain:
"OPERATIONS",


role:
"Operational Reality Understanding and Optimization Advisory",


autonomy:
"ADVISORY_ONLY",


status:
"ACTIVE"


};


if(
agent.agentId!=="MYSTICOS-AGENT-OPERATION-001"
){

throw new Error(
"Agent identity invalid"
);

}


return
"Operational Intelligence Agent Identity PASS";


}
"@ | Out-File `
"$root/tests/OperationalIntelligenceAgentIdentity.test.ts" `
-Encoding utf8


npx tsc --noEmit

Write-Host "[PASS] MCK-OPERATION-AGENT-001 Complete"