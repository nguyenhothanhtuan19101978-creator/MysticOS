// src/core/intelligence/IntelligenceSignal.ts


export interface IntelligenceSignal {


    id:string;


    source:string;


    topic:string;


    confidence:number;


    data:unknown;


    timestamp:number;


}