export type ImprovementStatus =

    | "PROPOSED"

    | "ACCEPTED"

    | "REJECTED"

    | "IMPLEMENTED";





export interface ImprovementProposal {


    id:string;



    source:string;



    description:string;



    status:

        ImprovementStatus;



    confidence:number;



    timestamp:number;



}

