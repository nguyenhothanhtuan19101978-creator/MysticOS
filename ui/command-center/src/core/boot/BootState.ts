// src/core/boot/BootState.ts


export const BootState = {


    IDLE:
        "IDLE",


    BOOTING:
        "BOOTING",


    LOADING_SERVICES:
        "LOADING_SERVICES",


    INITIALIZING:
        "INITIALIZING",


    DIAGNOSTICS:
        "DIAGNOSTICS",


    READY:
        "READY",


    FAILED:
        "FAILED"


} as const;



export type BootState =
    typeof BootState[keyof typeof BootState];






export interface BootStatus {


    state:BootState;


    startedAt:number;


    completedAt?:number;


    error?:unknown;


}






export function createBootStatus():

BootStatus {


    return {


        state:
            BootState.IDLE,


        startedAt:
            Date.now()


    };


}