export type RealityIssueSeverity =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "P0";


export interface RealityIssueContract {

    id:string;

    layer:string;

    message:string;

    severity:RealityIssueSeverity;

    timestamp:string;

}

