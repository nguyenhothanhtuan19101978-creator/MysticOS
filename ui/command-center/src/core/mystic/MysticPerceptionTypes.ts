export type MysticPerceptionSource =

    | "RUNTIME"

    | "SECURITY"

    | "MEMORY"

    | "ENVIRONMENT";





export interface MysticPerception {


    id:string;


    source:MysticPerceptionSource;


    signal:string;


    summary:string;


    observedAt:number;


}
