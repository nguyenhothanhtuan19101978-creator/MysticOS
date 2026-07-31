import type {
    SecurityResponsePlan
}
from "./SecurityResponseTypes";


import type {
    RuntimeEnforcementRequest
}
from "./RuntimeEnforcementTypes";



export class SecurityResponseEnforcementAdapter {



    createRequest(

        plan:SecurityResponsePlan

    ):RuntimeEnforcementRequest {


        return {

            id:

                crypto.randomUUID(),


            responsePlan:

                plan,


            status:

                "PENDING",


            requestedAt:

                Date.now()

        };

    }


}



export const securityResponseEnforcementAdapter =

    new SecurityResponseEnforcementAdapter();
