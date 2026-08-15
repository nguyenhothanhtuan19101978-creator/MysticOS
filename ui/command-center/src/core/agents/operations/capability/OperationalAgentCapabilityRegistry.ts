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

