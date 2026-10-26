import type {
 OperationalLearningMemoryRecord
}
from "../contracts/OperationalLearningMemoryContract";



export class OperationalLearningMemoryEngine {



learn(
    input:
    {
        routeId:string;

        deviationMinutes:number[];

    }
)
:
OperationalLearningMemoryRecord
{


    const count =
    input.deviationMinutes.length;



    const average =
    input.deviationMinutes.reduce(
        (a,b)=>a+b,
        0
    )
    /
    count;



    let pattern: OperationalLearningMemoryRecord["learnedPattern"];



    let confidence: number;



    if(
        average <= 5
    ){

        pattern =
        "HIGH_STABILITY";

        confidence =
        0.9;

    }


    else if(
        average > 15
    ){

        pattern =
        "DELAY_TENDENCY";

        confidence =
        0.7;

    }



    else {

        pattern =
        "VARIABLE_OPERATION";

        confidence =
        0.6;

    }



    return {


        learningId:
        `${input.routeId}-LEARNING-001`,


        routeId:
        input.routeId,


        learnedPattern:
        pattern,


        confidence,


        evidenceCount:
        count


    };


}



}

