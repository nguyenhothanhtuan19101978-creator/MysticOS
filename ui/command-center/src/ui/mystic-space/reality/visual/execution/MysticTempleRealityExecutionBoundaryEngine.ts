import type {

    MysticTempleRealityExecutionRequest,

    MysticTempleRealityExecutionDecision

} from "./MysticTempleRealityExecutionContract";



export class MysticTempleRealityExecutionBoundaryEngine {



    evaluate(

        request:
        MysticTempleRealityExecutionRequest

    ):
    MysticTempleRealityExecutionDecision {



        if(
            request.requiresFounderApproval
        ){

            return {

                realityId:
                request.realityId,


                mode:
                "REQUIRE_FOUNDER_APPROVAL",


                executable:
                false,


                reason:
                "FOUNDER_AUTHORITY_REQUIRED",


                createdAt:
                Date.now()

            };

        }



        if(
            request.confidence < 0.5
        ){

            return {

                realityId:
                request.realityId,


                mode:
                "BLOCKED",


                executable:
                false,


                reason:
                "INSUFFICIENT_DECISION_CONFIDENCE",


                createdAt:
                Date.now()

            };

        }



        return {

            realityId:
            request.realityId,


            mode:
            "AUTO_EXECUTE_ALLOWED",


            executable:
            true,


            reason:
            "WITHIN_AUTONOMOUS_BOUNDARY",


            createdAt:
            Date.now()

        };

    }

}