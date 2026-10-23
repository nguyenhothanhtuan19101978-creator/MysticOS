export interface OperationalSignal {


 signalType:
    | "SCHEDULE_SHIFT"
    | "VEHICLE_CHANGE"
    | "DRIVER_CHANGE"
    | "FREQUENCY_CHANGE"
    | "ANOMALY";


 severity:
    | "LOW"
    | "MEDIUM"
    | "HIGH";


 confidence:number;


 evidence:string;

}



export class OperationalSignalEngine {


 createSignal(
    type:string,
    confidence:number
 ){

    return {

        signalType:type,

        severity:
            confidence >= 0.8
            ? "LOW"
            : "MEDIUM",

        confidence,

        evidence:
        "Operational observation"

    };

 }

}
