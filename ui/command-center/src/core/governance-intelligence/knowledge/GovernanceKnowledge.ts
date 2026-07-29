export type GovernanceKnowledgeType =

    | "PRINCIPLE"

    | "PATTERN"

    | "RULE"

    | "LESSON";





export interface GovernanceKnowledge {


    id:string;



    type:
        GovernanceKnowledgeType;



    title:string;



    description:string;



    confidence:number;



    evidenceCount:number;



    createdAt:number;



    lastUpdated:number;



}

