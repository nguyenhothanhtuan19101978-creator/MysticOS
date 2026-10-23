// src/core/security/intelligence/learning/SecurityLearningEngine.ts

import type {

    SecurityDecisionFeedback

}
from "./SecurityDecisionFeedback";



import type {

    SecurityPatternScore

}
from "./SecurityPatternScore";





export class SecurityLearningEngine {


    private feedback:

        SecurityDecisionFeedback[] = [];




    recordFeedback(

        feedback:SecurityDecisionFeedback

    ):void {


        this.feedback.push(

            feedback

        );


    }





    analyzePattern(

        pattern:string

    ):SecurityPatternScore {



        const matches =

            this.feedback.filter(

                item =>

                    item.eventId === pattern

            );



        const occurrences =

            matches.length;



        const blockedCount =

            matches.filter(

                item =>

                    item.outcome === "REJECTED"

            ).length;



        const reviewedCount =

            matches.filter(

                item =>

                    item.outcome === "DEFERRED"

            ).length;



        return {


            pattern,


            occurrences,


            blockedCount,


            reviewedCount,


            confidence:

                occurrences === 0

                    ? 0

                    :

                    blockedCount / occurrences,


            updatedAt:

                Date.now()


        };


    }


}




export const securityLearningEngine =

    new SecurityLearningEngine();
