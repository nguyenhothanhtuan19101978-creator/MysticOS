import type {

    ArchitectureDecision

}

from "../decision-memory/ArchitectureDecision";



import {

    decisionGuardian

}

from "../guardian/DecisionGuardian";



import type {

    AdvisoryReport

}

from "./AdvisoryReport";



import type {

    GovernanceRecommendation

}

from "./GovernanceRecommendation";





export class AdvisoryEngine {



    analyze(

        decision:ArchitectureDecision

    ):

    AdvisoryReport {



        const assessment =

            decisionGuardian

                .evaluate(

                    decision

                );





        const recommendations:

            GovernanceRecommendation[] = [];





        if(

            assessment.status === "REVIEW"

        ){


            recommendations.push({

                id:

                    crypto.randomUUID(),



                decisionId:

                    decision.id,



                priority:

                    "MEDIUM",



                message:

                    "Decision requires additional governance review",



                reason:

                    assessment.findings.join(","),



                timestamp:

                    Date.now()

            });


        }





        if(

            assessment.status === "BLOCKED"

        ){


            recommendations.push({

                id:

                    crypto.randomUUID(),



                decisionId:

                    decision.id,



                priority:

                    "HIGH",



                message:

                    "Decision violates governance constitution",



                reason:

                    assessment.findings.join(","),



                timestamp:

                    Date.now()

            });


        }





        return {


            decisionId:

                decision.id,



            recommendations,



            generatedAt:

                Date.now()



        };


    }



}





export const advisoryEngine =

    new AdvisoryEngine();

