/**
 * Genesis Fortress State
 *
 * MCK-003.GOV.SEC.7.3
 */


export type FortressMode =


    | "ACTIVE"

    | "LOCKED"

    | "COMPROMISED"

    | "RECOVERY";





export interface FortressState {


    mode:FortressMode;


    integrity:number;


    timestamp:number;


}