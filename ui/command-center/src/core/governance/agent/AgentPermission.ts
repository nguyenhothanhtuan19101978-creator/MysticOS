/**
 * MysticOS Agent Permission Model
 *
 * MCK-003.GOV.SEC.6.1
 */


export type AgentPermission =


    | "READ_MEMORY"

    | "WRITE_MEMORY"

    | "EXECUTE_TASK"

    | "ACCESS_SYSTEM"

    | "AUTONOMOUS_DECISION";





export interface AgentPermissionSet {


    agentId:string;


    permissions:AgentPermission[];


}