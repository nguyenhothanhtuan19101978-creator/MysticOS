import type {
OperationalAgentRole
}
from "./OperationalAgentRole";


export interface OperationalOrchestrationContext {


id:string;


agents:OperationalAgentRole[];


mission:string;


}

