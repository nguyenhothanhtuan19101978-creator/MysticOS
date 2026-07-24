// src/core/governance-loop/GovernanceCycle.ts


export interface GovernanceCycle {


    id:string;


    stage:string;


    status:string;


    progress:number;


    startedAt:number;


    completedAt?:number;


}