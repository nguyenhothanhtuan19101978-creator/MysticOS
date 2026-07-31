export type SecurityEventType =


    | "IDENTITY_FAILURE"

    | "PERMISSION_DENIED"

    | "SUSPICIOUS_ACTIVITY"

    | "ACCESS_ANOMALY";




export interface SecurityEventRecord {


    id:string;


    type:SecurityEventType;


    source:string;


    identityId?:string;


    description:string;


    severity:

        "LOW"

        | "MEDIUM"

        | "HIGH";


    timestamp:number;


}
