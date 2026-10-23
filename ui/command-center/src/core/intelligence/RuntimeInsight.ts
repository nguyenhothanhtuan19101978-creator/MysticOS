// src/core/intelligence/RuntimeInsight.ts


export interface RuntimeInsight {


    id:string;


    category:string;


    severity:
        | "info"
        | "warning"
        | "critical";


    message:string;


    source:string;


    timestamp:number;


    metadata?:unknown;


}