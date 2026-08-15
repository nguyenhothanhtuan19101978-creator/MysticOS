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

