import type {
 DecisionEvidenceLevel
}
from "../contracts/OperationalDecisionEvidenceContract";


export class OperationalDecisionEvidenceEngine {



 generate(
    anomalyDetected:boolean,
    forecastStatus:string
 )
 : DecisionEvidenceLevel {



    if(
        anomalyDetected &&
        forecastStatus === "RISK"
    ){

        return "CRITICAL";

    }



    if(anomalyDetected){

        return "WARNING";

    }



    return "INFO";


 }


}

