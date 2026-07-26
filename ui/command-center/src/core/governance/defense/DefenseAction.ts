/**
 * Defense Action Model
 *
 * MCK-003.GOV.SEC.7.6
 */


export type DefenseActionType =


    | "MONITOR"

    | "ISOLATE"

    | "LOCK_RESOURCE"

    | "EMERGENCY_MODE"


    // AutonomousDefenseController compatibility

    | "ISOLATE_AGENT"

    | "EMERGENCY_LOCK"

    | "RECOVER_STATE";







export interface DefenseAction {


    type:DefenseActionType;


    target:string;


    reason:string;


    requiresApproval:boolean;


}







/**
 * Autonomous Defense Command
 */


export interface DefenseCommand {


    id:string;


    action:DefenseActionType;


    target:string;


    priority:number;


    requiresFounderApproval:boolean;


    timestamp:number;


}