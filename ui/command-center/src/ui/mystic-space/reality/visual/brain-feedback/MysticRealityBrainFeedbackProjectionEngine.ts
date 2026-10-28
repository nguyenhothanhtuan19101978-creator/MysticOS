import type {

    RealityBrainFeedbackInput,

    RealityBrainFeedbackProjection

} from "./MysticRealityBrainFeedbackContract";



export class MysticRealityBrainFeedbackProjectionEngine {



    project(

        input:
        RealityBrainFeedbackInput

    ):
    RealityBrainFeedbackProjection {



        const count =
            input.feedback.length;



        const confidence =

            count === 0

            ?

            0

            :

            input.feedback.reduce(

                (
                    total,
                    item

                ) =>

                    total + item.confidence,

                0

            )
            /
            count;



        return {


            realityId:
            input.realityId,


            feedbackCount:
            count,


            projectionReady:
            confidence >= 0.5,


            visualState:

            confidence >= 0.8

            ?

            "REALITY_ADAPTATION_ACTIVE"

            :

            "REALITY_WAITING_FOR_CONFIRMATION",


            evidence:
            input.feedback,


            timestamp:
            Date.now()

        };

    }

}