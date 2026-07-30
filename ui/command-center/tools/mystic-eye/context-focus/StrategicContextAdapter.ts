import { ContextRecommendationModel }
from "./ContextRecommendationModel";

import { StrategicInterfaceValidator }
from "./StrategicInterfaceValidator";


export class StrategicContextAdapter {


    private recommendation =
        new ContextRecommendationModel();


    private validator =
        new StrategicInterfaceValidator();



    adapt(
        context: unknown,
        insight: unknown
    ) {


        const payload = {

            source: "mystic-eye",

            context,

            insight,

            confidence: 0.5,

            timestamp: Date.now()

        };


        const validation =
            this.validator.validate(payload);


        return {

            payload: validation.payload,

            recommendation:
                this.recommendation.generate(payload)

        };

    }


}
