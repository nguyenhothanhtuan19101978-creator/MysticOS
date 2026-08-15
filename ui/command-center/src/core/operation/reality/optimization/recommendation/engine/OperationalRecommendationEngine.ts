import type {
 OperationalRecommendation
}
from "../contracts/OperationalRecommendationContract";



export class OperationalRecommendationEngine {



 recommend(
    input:
    {
        routeId:string;

        patternType:string;

        confidence:number;

        riskScore:number;

    }
 )
 :
 OperationalRecommendation
 {



    let type =
    "NO_ACTION_REQUIRED";



    if(
        input.patternType ===
        "STABLE_OPERATION"
        &&
        input.riskScore < 0.5
    ){

        type =
        "STABILITY_CONFIRMED";

    }



    if(
        input.riskScore >= 0.5
    ){

        type =
        "DELAY_RISK_WARNING";

    }



    return {


        recommendationId:
        `${input.routeId}-REC-001`,


        routeId:
        input.routeId,


        recommendationType:
        type,


        confidence:
        input.confidence,


        evidence:
        [

            input.patternType,

            `RISK_SCORE:${input.riskScore}`

        ]


    };


 }


}

