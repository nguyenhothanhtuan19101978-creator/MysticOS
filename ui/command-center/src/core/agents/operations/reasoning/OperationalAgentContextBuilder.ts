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

