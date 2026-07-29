export type GuardianStatus =

    | "APPROVED"

    | "REVIEW"

    | "BLOCKED";





export interface GuardianAssessment {


    decisionId:string;



    status:

        GuardianStatus;



    confidence:number;



    findings:string[];



    timestamp:number;



}

