export type SecurityInsightLevel =

    | "NORMAL"

    | "WARNING"

    | "MEDIUM"

    | "HIGH"

    | "CRITICAL";





export interface SecurityInsight {


    id:string;



    patternId?:string;



    level:SecurityInsightLevel;



    riskScore?:number;



    confidence?:number;



    trend?:string;



    activeThreats?:number;



    message:string;



    recommendation?:string;



    createdAt?:number;



    generatedAt?:number;


}
