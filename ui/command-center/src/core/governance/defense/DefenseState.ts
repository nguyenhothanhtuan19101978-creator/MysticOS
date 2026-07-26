/**
 * Defense System State
 */


export type DefenseMode =


    | "NORMAL"

    | "ALERT"

    | "LOCKDOWN"

    | "RECOVERY";





export interface DefenseState {


    mode:DefenseMode;


    timestamp:number;


}