/**
 * Access Control Policy
 */


export interface AccessPolicy {


    resource:string;


    requiredPermission:string;


    minimumTrust:number;


}