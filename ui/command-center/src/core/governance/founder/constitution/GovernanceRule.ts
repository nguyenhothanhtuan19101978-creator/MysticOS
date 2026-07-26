/**
 * MysticOS Governance Rules
 *
 * MCK-003.GOV.SEC.5.6
 */


export type GovernanceAction =


    | "UPDATE_FOUNDER"

    | "CHANGE_PERMISSION"

    | "EMERGENCY_ACTION"

    | "GENESIS_RESTORE"

    | "SYSTEM_CONTROL";





export interface GovernanceRule {


    action:GovernanceAction;


    requireMFA:boolean;


    requireAudit:boolean;


    requireBackup:boolean;


}