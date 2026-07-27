// src/core/intelligence/bridge/IntelligenceStatus.ts


export interface IntelligenceStatus {


    online:boolean;


    insights:number;


    learningSignals:number;


    adaptiveResponses:number;


    lastUpdate:number;


    state:
        | "idle"
        | "learning"
        | "adapting"
        | "optimizing";


}