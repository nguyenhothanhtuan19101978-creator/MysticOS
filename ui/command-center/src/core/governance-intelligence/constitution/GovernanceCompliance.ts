export type ComplianceLevel =

    | "COMPLIANT"

    | "WARNING"

    | "VIOLATION";





export interface GovernanceCompliance {


    decisionId:string;



    level:

        ComplianceLevel;



    score:number;



    reasons:string[];



    timestamp:number;



}

