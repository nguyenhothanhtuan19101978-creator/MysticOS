import type {

    GovernanceRecommendation

}

from "./GovernanceRecommendation";





export interface AdvisoryReport {


    decisionId:string;



    recommendations:

        GovernanceRecommendation[];



    generatedAt:number;



}

