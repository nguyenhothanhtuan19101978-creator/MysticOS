/**
 * Emergency Command Policy
 *
 * MCK-003.GOV.SEC.5.5
 */


export type EmergencyCommand =


    | "LOCK_SYSTEM"

    | "START_RECOVERY"

    | "RESTORE_GENESIS";





export interface EmergencyPolicy {


    requireMFA:boolean;


    requireFounderAuthority:boolean;


    requireAudit:boolean;


}