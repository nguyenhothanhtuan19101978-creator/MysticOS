export type FounderControlDomain =


    | "SOVEREIGNTY"

    | "CONSTITUTION"

    | "RUNTIME"

    | "EMERGENCY"

    | "INTELLIGENCE";




export interface FounderControlState {


    activeDomain:
        FounderControlDomain;


    authority:
        "FOUNDER";


    governanceStatus:
        "STABLE"
        | "WARNING"
        | "CRITICAL";


    timestamp:
        number;
}



export interface FounderControlRequest {


    domain:
        FounderControlDomain;


    intent:
        string;


    founderConfirmed:
        boolean;


    timestamp:
        number;
}