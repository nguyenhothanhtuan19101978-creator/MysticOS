/**
 * Founder Authority Commands
 *
 * MCK-003.GOV.SEC.5.4
 */


export type FounderCommand =


    | "UPDATE_PROFILE"

    | "MODIFY_PERMISSION"

    | "EMERGENCY_LOCK"

    | "START_RECOVERY"

    | "GENESIS_RESTORE"

    | "SYSTEM_SHUTDOWN";





export interface AuthorityRequest {


    command:FounderCommand;


    requester:string;


    timestamp:number;


}