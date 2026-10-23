export type GovernanceInsightCategory =

    | "ARCHITECTURE"

    | "RISK"

    | "PROCESS"

    | "LEARNING";




export interface GovernanceInsightRecord {


    id:string;


    category:
        GovernanceInsightCategory;



    title:string;



    description:string;



    sourceCount:number;



    confidence:number;



    timestamp:number;



}

