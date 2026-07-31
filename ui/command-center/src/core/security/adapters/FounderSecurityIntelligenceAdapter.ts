import {

    securityInsightEngine

}
from "../intelligence/SecurityInsightEngine";



import type {

    SecurityInsight

}
from "../intelligence/SecurityInsightTypes";





export interface FounderSecurityOverview {


    level:string;


    status:string;


    riskScore:number;


    confidence:number;


    activeThreats:number;


    threatTrend:string;


    message:string;


    recommendation:string;


    generatedAt:number;


}







export class FounderSecurityIntelligenceAdapter {



    getSecurityInsight():

        SecurityInsight {


        return (

            securityInsightEngine.generate()

        );


    }







    getOverview():

        FounderSecurityOverview {


        const insight =

            this.getSecurityInsight();




        return {


            level:

                insight.level,



            status:

                insight.level,



            riskScore:

                insight.riskScore,



            confidence:

                insight.confidence,



            activeThreats:

                insight.activeThreats,



            threatTrend:

                insight.trend,



            message:

                insight.message,



            recommendation:

                insight.recommendation,



            generatedAt:

                insight.generatedAt


        };


    }



}







export const founderSecurityIntelligenceAdapter =

    new FounderSecurityIntelligenceAdapter();

