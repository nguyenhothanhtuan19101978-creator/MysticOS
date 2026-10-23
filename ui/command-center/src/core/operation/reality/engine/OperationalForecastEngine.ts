import type {
 OperationalForecastStatus
}
from "../contracts/OperationalForecastContract";


export class OperationalForecastEngine {


 forecast(
    stability:number,
    anomalyRate:number
 )
 : OperationalForecastStatus {


    if(
        stability >= 0.85 &&
        anomalyRate < 0.15
    ){

        return "STABLE";

    }


    if(anomalyRate < 0.40){

        return "WATCH";

    }


    return "RISK";


 }


}

