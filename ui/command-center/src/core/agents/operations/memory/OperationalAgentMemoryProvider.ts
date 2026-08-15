import type {
OperationalAgentMemoryContext
}
from "./OperationalAgentMemoryContext";


export class OperationalAgentMemoryProvider {



getContext(

agentId:string

):

OperationalAgentMemoryContext {


return {


agentId,


memorySource:
"OperationalMemoryRepository",


availableRecords:0,


lastUpdated:
new Date().toISOString()


};


}


}

