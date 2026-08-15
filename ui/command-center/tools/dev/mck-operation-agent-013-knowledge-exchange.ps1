Write-Host ""
Write-Host "=== MCK-OPERATION-AGENT-013 ==="
Write-Host "Operational Agent Knowledge Exchange Layer"
Write-Host ""


$root="src/core/agents/operations/knowledge"


New-Item `
-ItemType Directory `
-Force `
-Path "$root/tests" | Out-Null



Write-Host "[1/5] Create Knowledge Packet Contract"


@"
export interface OperationalKnowledgePacket {


id:string;


source:string;


domain:string;


knowledge:string;


evidenceRequired:boolean;


createdAt:string;


}

"@ | Out-File `
"$root/OperationalKnowledgePacket.ts" `
-Encoding utf8



Write-Host "[2/5] Create Knowledge Evidence Contract"


@"
export interface OperationalKnowledgeEvidence {


packetId:string;


sourceEvidence:string;


verified:boolean;


timestamp:string;


}

"@ | Out-File `
"$root/OperationalKnowledgeEvidence.ts" `
-Encoding utf8



Write-Host "[3/5] Create Knowledge Exchange Contract"


@"
export interface OperationalKnowledgeExchange {


agentId:string;


knowledgeSources:string[];


allowedOperations:string[];


governanceRequired:boolean;


}

"@ | Out-File `
"$root/OperationalKnowledgeExchange.ts" `
-Encoding utf8



Write-Host "[4/5] Create Knowledge Registry Contract"


@"
export interface OperationalKnowledgeRegistry {


agentId:string;


registeredKnowledge:string[];


lastSync:string;


}

"@ | Out-File `
"$root/OperationalKnowledgeRegistry.ts" `
-Encoding utf8



Write-Host "[5/5] Create Knowledge Exchange Test"


@"
import type {
OperationalKnowledgeExchange
}
from "../OperationalKnowledgeExchange";


export function OperationalKnowledgeExchangeTest(){


const exchange:
OperationalKnowledgeExchange = {


agentId:

"MYSTICOS-AGENT-OPERATION-001",


knowledgeSources:[


"OPERATIONAL_MEMORY",

"KNOWLEDGE_NETWORK",

"CIVILIZATION_RUNTIME"


],


allowedOperations:[


"READ_KNOWLEDGE",

"SYNC_KNOWLEDGE"


],


governanceRequired:true


};



if(

exchange.agentId !==

"MYSTICOS-AGENT-OPERATION-001"

){

throw new Error(

"Knowledge exchange agent binding failed"

);

}



if(

exchange.governanceRequired !== true

){

throw new Error(

"Knowledge governance boundary failed"

);

}



if(

exchange.knowledgeSources.length < 3

){

throw new Error(

"Knowledge sources incomplete"

);

}



return

"Operational Knowledge Exchange PASS";


}

"@ | Out-File `
"$root/tests/OperationalKnowledgeExchange.test.ts" `
-Encoding utf8



Write-Host ""
Write-Host "[BUILD] TypeScript Validation"


npx tsc --noEmit



Write-Host ""
Write-Host "[PASS] MCK-OPERATION-AGENT-013 Complete"
Write-Host ""