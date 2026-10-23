export type ThreatLevel =


    | "LOW"

    | "MEDIUM"

    | "HIGH";




export interface ThreatSignal {


    id:string;


    sourceEventId:string;


    level:ThreatLevel;


    description:string;


    timestamp:number;


}
