import type {
OperationalAgentPermission
}
from "./OperationalAgentPermission";


export interface OperationalAgentGovernanceBoundary {


agentId:string;


allowedPermissions:
OperationalAgentPermission[];


requiresApproval:boolean;


}

