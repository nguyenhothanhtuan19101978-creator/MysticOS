// src/core/intelligence/learning/LearningSignal.ts


export interface LearningSignal {


    id:string;


    source:string;


    category:string;


    signal:
        | "pattern"
        | "error"
        | "optimization"
        | "adaptation";



    weight:number;


    message:string;


    timestamp:number;


    metadata?:unknown;


}