import type {
    SecurityAuditTimelineRecord
}
from "../audit/SecurityAuditTimelineRegistry";


import {
    securityEvidenceService
}
from "../audit/SecurityEvidenceService";





export interface SecurityEvidenceInsight {


    totalEvents:number;


    threatCount:number;


    governanceCount:number;


    responseCount:number;


    riskLevel:
        | "LOW"
        | "MEDIUM"
        | "HIGH";


    generatedAt:number;


}







export class SecurityEvidenceIntelligenceAdapter {



    analyze():

        SecurityEvidenceInsight {



        const events:

            SecurityAuditTimelineRecord[] =

                securityEvidenceService.getTimeline();




        const threatCount =

            events.filter(

                event =>

                    event.type === "THREAT_SIGNAL"

            ).length;





        const governanceCount =

            events.filter(

                event =>

                    event.type === "GOVERNANCE_REVIEW"

            ).length;





        const responseCount =

            events.filter(

                event =>

                    event.type === "RESPONSE_PLAN"

            ).length;






        let riskLevel:

            SecurityEvidenceInsight["riskLevel"] =

                "LOW";





        if(threatCount > 10){

            riskLevel = "HIGH";

        }

        else if(threatCount > 3){

            riskLevel = "MEDIUM";

        }






        return {


            totalEvents:

                events.length,


            threatCount,


            governanceCount,


            responseCount,


            riskLevel,


            generatedAt:

                Date.now()


        };


    }


}







export const securityEvidenceIntelligenceAdapter =

    new SecurityEvidenceIntelligenceAdapter();
