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

