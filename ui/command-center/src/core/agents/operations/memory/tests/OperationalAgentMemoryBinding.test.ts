import {
OperationalAgentMemoryProvider
}
from "../OperationalAgentMemoryProvider";


export function OperationalAgentMemoryBindingTest(){


const provider =
new OperationalAgentMemoryProvider();



const context =
provider.getContext(

"MYSTICOS-AGENT-OPERATION-001"

);



if(
context.memorySource!=="OperationalMemoryRepository"
){

throw new Error(
"Agent memory binding failed"
);

}


return
"Operational Agent Memory Binding PASS";


}

