import type {

    ApprovalDecision

}

from "./ApprovalDecision";





export class DecisionApprovalEngine {



    evaluate(

        confidence:number

    ):

    ApprovalDecision {



        let status:

        ApprovalDecision["status"];



        if(confidence >= 0.85){


            status = "approved";


        }

        else if(confidence >= 0.6){


            status = "review";


        }

        else {


            status = "rejected";


        }





        return {



            decisionId:

                crypto.randomUUID(),



            status,



            reason:

                status === "approved"

                ?

                "Decision automatically approved"

                :

                status === "review"

                ?

                "Founder review required"

                :

                "Decision confidence insufficient",



            confidence,



            timestamp:

                Date.now()



        };



    }



}





export const decisionApprovalEngine =

    new DecisionApprovalEngine();

