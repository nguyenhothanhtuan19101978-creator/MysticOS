// src/core/security/intelligence/learning/SecurityDecisionFeedback.ts

export type SecurityFeedbackOutcome =

    | "APPROVED"
    | "REJECTED"
    | "DEFERRED";



export interface SecurityDecisionFeedback {


    id:string;


    eventId:string;


    outcome:SecurityFeedbackOutcome;


    timestamp:number;


}
