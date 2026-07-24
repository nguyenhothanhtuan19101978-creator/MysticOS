// src/core/decision/Decision.ts


export const DecisionStatus = {


    PENDING: "pending",


    APPROVED: "approved",


    REJECTED: "rejected"


} as const;



export type DecisionStatus =

    typeof DecisionStatus[keyof typeof DecisionStatus];





export interface Decision {


    id:string;


    proposalId:string;


    result:string;


    confidence:number;


    status:DecisionStatus;



    priority:number;


    reward:number;


    risk:number;



    timestamp:number;


}