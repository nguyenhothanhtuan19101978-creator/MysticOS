import type {

    IdentityContext

}
from "./IdentityTypes";




export type IdentityVerificationStatus =

    | "VERIFIED"
    | "REJECTED"
    | "UNKNOWN";




export interface IdentityVerificationResult {


    identity:IdentityContext;


    status:IdentityVerificationStatus;


    reason:string;


    timestamp:number;


}
