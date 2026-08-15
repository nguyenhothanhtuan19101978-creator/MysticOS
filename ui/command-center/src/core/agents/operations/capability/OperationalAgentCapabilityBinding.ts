import type {
OperationalCapabilityType
}
from "./OperationalCapabilityType";


export interface OperationalAgentCapabilityBinding {


agentId:string;


capabilityId:string;


type:
OperationalCapabilityType;


enabled:boolean;


governanceRequired:boolean;


}

