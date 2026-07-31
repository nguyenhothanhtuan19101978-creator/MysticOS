export type ThreatPatternCategory =

    | "NETWORK"

    | "IDENTITY"

    | "PERMISSION"

    | "RUNTIME"

    | "UNKNOWN";





export interface ThreatPatternRecord {


    id:string;


    category:ThreatPatternCategory;


    signature:string;


    occurrenceCount:number;


    lastDetectedAt:number;


}
