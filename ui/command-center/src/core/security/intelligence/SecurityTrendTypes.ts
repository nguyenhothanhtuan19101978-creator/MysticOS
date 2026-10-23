export type SecurityTrendDirection =

    | "IMPROVING"

    | "STABLE"

    | "ESCALATING";





export interface SecurityTrendInsight {


    direction:SecurityTrendDirection;


    previousRiskScore:number;


    currentRiskScore:number;


    change:number;


    message:string;


    generatedAt:number;


}
