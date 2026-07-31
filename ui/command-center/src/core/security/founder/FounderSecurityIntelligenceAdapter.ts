import {
    securityAnalyticsEngine
}
from "../analytics/SecurityAnalyticsEngine";





export interface FounderSecurityOverview {


    status:
        | "STABLE"
        | "WARNING"
        | "CRITICAL";


    riskScore:number;


    threatTrend:
        | "NORMAL"
        | "INCREASING"
        | "ELEVATED";


    message:string;


    generatedAt:number;


}







export class FounderSecurityIntelligenceAdapter {





    getOverview():

        FounderSecurityOverview {



        const report =

            securityAnalyticsEngine.analyze();





        return {


            status:

                report.posture,



            riskScore:

                report.riskScore,



            threatTrend:

                report.threatTrend,



            message:

                report.summary,



            generatedAt:

                report.generatedAt


        };


    }




}







export const founderSecurityIntelligenceAdapter =

    new FounderSecurityIntelligenceAdapter();
