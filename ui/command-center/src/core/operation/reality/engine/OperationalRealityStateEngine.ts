import type {
 OperationalRealityStatus
}
from "../contracts/OperationalRealityStateContract";


export class OperationalRealityStateEngine {


 evaluate(
    scheduleHealth:number,
    assignmentHealth:number,
    patternConfidence:number
 ): OperationalRealityStatus {


    const score =
    (
        scheduleHealth +
        assignmentHealth +
        patternConfidence
    ) / 3;



    if(score >= 0.85){

        return "STABLE";

    }


    if(score >= 0.60){

        return "CHANGING";

    }


    if(score >= 0.30){

        return "DEGRADED";

    }


    return "UNKNOWN";

 }

}

