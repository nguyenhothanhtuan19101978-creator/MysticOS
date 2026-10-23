import type {
 OperationalAnomaly
}
from "../contracts/OperationalAnomalyContract";


export class OperationalAnomalyEngine {


 detectDepartureDeviation(
    routeId:string,
    expected:string,
    actual:string
 )
 : OperationalAnomaly | null {



    if(expected !== actual){


        return {

            anomalyId:
            "ANOMALY-DEPARTURE-001",


            routeId,


            type:
            "DEPARTURE_DELAY",


            severity:
            "MEDIUM",


            description:
            "Departure time deviation detected",


            confidence:
            0.85,


            evidence:
            "Expected " + expected + ", Observed " + actual,


            detectedAt:
            new Date().toISOString()

        };

    }


    return null;

 }


}

