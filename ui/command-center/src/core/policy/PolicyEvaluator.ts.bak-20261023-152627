// src/core/policy/PolicyEvaluator.ts


import type {

    PolicyContext

}

from "./PolicyContext";


import type {

    PolicyDecision

}

from "./PolicyDecision";





export class PolicyEvaluator {



evaluate(

    context:PolicyContext,

    policies:any[]

):PolicyDecision {



    const matched =

        policies.find(

            policy =>

            policy.active &&

            (

                policy.scope === context.resource

                ||

                policy.scope === "*"

            )

        );





    return {


        allowed:

        Boolean(

            matched

        ),



        reason:

        matched

        ?

        `Policy matched for ${context.action}`

        :

        `No policy for ${context.action}`,



        policyId:

        matched?.id ?? "",



        confidence:

        matched

        ?

        1

        :

        0,



        timestamp:

        Date.now()



    };



}



}