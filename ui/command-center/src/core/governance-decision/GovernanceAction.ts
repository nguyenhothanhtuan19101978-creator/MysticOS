// src/core/governance-decision/GovernanceAction.ts


export interface GovernanceAction {


    id:string;


    type:string;


    target:string;


    priority:number;


    confidence:number;


    timestamp:number;


}