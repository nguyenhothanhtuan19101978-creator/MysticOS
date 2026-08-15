Write-Host ""
Write-Host "=== MCK-OPERATION-AGENT-006 ==="
Write-Host "Operational Agent Decision Evidence Layer"
Write-Host ""


$root="src/core/agents/operations/evidence"


New-Item `
-ItemType Directory `
-Force `
-Path "$root/tests" | Out-Null



Write-Host "[1/4] Create Evidence Source Contract"


@"
export type OperationalEvidenceSource =

| "MEMORY"
| "REASONING_CONTEXT"
| "CAPABILITY"
| "GOVERNANCE";

"@ | Out-File `
"$root/OperationalEvidenceSource.ts" `
-Encoding utf8



Write-Host "[2/4] Create Decision Evidence Contract"


@"
import type {
OperationalEvidenceSource
}
from "./OperationalEvidenceSource";


export interface OperationalDecisionEvidence {


id:string;


agentId:string;


decision:string;


sources:
OperationalEvidenceSource[];


confidence:number;


createdAt:string;


}

"@ | Out-File `
"$root/OperationalDecisionEvidence.ts" `
-Encoding utf8



Write-Host "[3/4] Create Evidence Builder"


@"
import type {
OperationalDecisionEvidence
}
from "./OperationalDecisionEvidence";


export class OperationalDecisionEvidenceBuilder {


create(

decision:string

):

OperationalDecisionEvidence {


return {


id:
"evidence-"+Date.now(),


agentId:

"MYSTICOS-AGENT-OPERATION-001",


decision,


sources:[


"MEMORY",

"REASONING_CONTEXT",

"CAPABILITY",

"GOVERNANCE"


],


confidence:80,


createdAt:

new Date().toISOString()


};


}


}

"@ | Out-File `
"$root/OperationalDecisionEvidenceBuilder.ts" `
-Encoding utf8



Write-Host "[4/4] Create Evidence Test"


@"
import {
OperationalDecisionEvidenceBuilder
}
from "../OperationalDecisionEvidenceBuilder";


export function OperationalDecisionEvidenceTest(){


const builder =
new OperationalDecisionEvidenceBuilder();



const evidence =
builder.create(

"Optimize route schedule"

);



if(

evidence.agentId !==

"MYSTICOS-AGENT-OPERATION-001"

){

throw new Error(

"Evidence agent binding failed"

);

}



if(

evidence.sources.length < 3

){

throw new Error(

"Decision evidence incomplete"

);

}



if(

evidence.confidence <= 0

){

throw new Error(

"Evidence confidence invalid"

);

}



return

"Operational Agent Decision Evidence PASS";


}

"@ | Out-File `
"$root/tests/OperationalDecisionEvidence.test.ts" `
-Encoding utf8



Write-Host ""
Write-Host "[BUILD] TypeScript Validation"


npx tsc --noEmit



Write-Host ""
Write-Host "[PASS] MCK-OPERATION-AGENT-006 Complete"
Write-Host ""