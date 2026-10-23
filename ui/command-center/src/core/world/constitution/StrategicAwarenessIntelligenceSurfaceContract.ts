export type StrategicAwarenessIntelligenceLevel =
    "OBSERVING"
    | "ACTIVE"
    | "CRITICAL";


export interface StrategicAwarenessIntelligenceMetric {

    readonly id:string;

    readonly name:string;

    readonly value:number;

    readonly status:
        "HEALTHY"
        | "WARNING"
        | "CRITICAL";

}



export interface StrategicAwarenessIntelligenceSignal {

    readonly signalId:string;

    readonly source:string;

    readonly message:string;

    readonly timestamp:number;

}



export interface StrategicAwarenessIntelligenceSurface {


    readonly surfaceId:string;


    readonly intelligenceLevel:
        StrategicAwarenessIntelligenceLevel;


    readonly metrics:
        StrategicAwarenessIntelligenceMetric[];


    readonly signals:
        StrategicAwarenessIntelligenceSignal[];


    readonly timestamp:number;

}



export interface StrategicAwarenessIntelligenceSurfaceProvider {


    getSurface():
        StrategicAwarenessIntelligenceSurface;

}

