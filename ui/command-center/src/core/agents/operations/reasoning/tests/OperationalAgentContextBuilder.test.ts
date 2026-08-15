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

