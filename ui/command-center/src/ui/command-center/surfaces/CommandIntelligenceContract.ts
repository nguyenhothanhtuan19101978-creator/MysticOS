export type IntelligenceLevel =

    | "INFO"
    | "WARNING"
    | "CRITICAL";



export interface CommandInsight {


    id:
        string;


    commandId:
        string;


    level:
        IntelligenceLevel;


    title:
        string;


    message:
        string;


    recommendation?:
        string;


    createdAt:
        number;

}