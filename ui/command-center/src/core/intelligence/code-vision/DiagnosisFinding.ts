export type DiagnosisSeverity =
    | "INFO"
    | "WARNING"
    | "CRITICAL";


export interface DiagnosisFinding {


    id:string;


    title:string;


    severity:DiagnosisSeverity;


    observation:string;


    cause:string;


    recommendation:string;


    confidence:number;


}