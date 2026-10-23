export interface IdentityVerificationAuditRecord {


    id:string;


    identityId:string;


    status:

        "VERIFIED"

        | "REJECTED"

        | "UNKNOWN";


    reason:string;


    source:string;


    timestamp:number;


}
